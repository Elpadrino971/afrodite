import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Helper to create response
function jsonResponse(data, status = 200) {
  return NextResponse.json(data, { status, headers: corsHeaders });
}

// Hash password (simple for MVP - use bcrypt in production)
function hashPassword(password) {
  return Buffer.from(password).toString('base64');
}

function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}

// Generate session token
function generateToken() {
  return uuidv4() + '-' + Date.now().toString(36);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request, { params }) {
  try {
    const db = await getDb();
    const pathSegments = params.path || [];
    const url = new URL(request.url);
    
    // Route: GET /api/health
    if (pathSegments[0] === 'health') {
      return jsonResponse({ status: 'ok', timestamp: new Date().toISOString() });
    }
    
    // Route: GET /api/creators
    if (pathSegments[0] === 'creators' && !pathSegments[1]) {
      const limit = parseInt(url.searchParams.get('limit') || '20');
      const skip = parseInt(url.searchParams.get('skip') || '0');
      const search = url.searchParams.get('search') || '';
      
      const query = { isCreator: true };
      if (search) {
        query.$or = [
          { displayName: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } },
        ];
      }
      
      const creators = await db.collection('users')
        .find(query)
        .project({ passwordHash: 0 })
        .sort({ subscriberCount: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();
      
      return jsonResponse({ creators });
    }
    
    // Route: GET /api/creators/:id
    if (pathSegments[0] === 'creators' && pathSegments[1]) {
      const creator = await db.collection('users').findOne(
        { id: pathSegments[1], isCreator: true },
        { projection: { passwordHash: 0 } }
      );
      
      if (!creator) {
        return jsonResponse({ error: 'Creator not found' }, 404);
      }
      
      return jsonResponse({ creator });
    }
    
    // Route: GET /api/posts
    if (pathSegments[0] === 'posts' && !pathSegments[1]) {
      const creatorId = url.searchParams.get('creatorId');
      const userId = url.searchParams.get('userId');
      const limit = parseInt(url.searchParams.get('limit') || '20');
      const skip = parseInt(url.searchParams.get('skip') || '0');
      
      const query = {};
      if (creatorId) query.creatorId = creatorId;
      
      let posts = await db.collection('posts')
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();
      
      // Check subscription status for each post
      if (userId) {
        const subscriptions = await db.collection('subscriptions')
          .find({ subscriberId: userId, status: 'active' })
          .toArray();
        const subscribedCreatorIds = subscriptions.map(s => s.creatorId);
        
        posts = posts.map(post => {
          const isSubscribed = subscribedCreatorIds.includes(post.creatorId);
          if (post.isPremium && !isSubscribed) {
            return {
              ...post,
              mediaUrls: post.previewUrl ? [post.previewUrl] : [],
              content: post.content?.substring(0, 100) + '...',
              isLocked: true,
            };
          }
          return { ...post, isLocked: false };
        });
      }
      
      return jsonResponse({ posts });
    }
    
    // Route: GET /api/posts/:id
    if (pathSegments[0] === 'posts' && pathSegments[1]) {
      const post = await db.collection('posts').findOne({ id: pathSegments[1] });
      if (!post) {
        return jsonResponse({ error: 'Post not found' }, 404);
      }
      return jsonResponse({ post });
    }
    
    // Route: GET /api/subscriptions/:userId
    if (pathSegments[0] === 'subscriptions' && pathSegments[1]) {
      const subscriptions = await db.collection('subscriptions')
        .find({ subscriberId: pathSegments[1], status: 'active' })
        .toArray();
      
      // Get creator details
      const creatorIds = subscriptions.map(s => s.creatorId);
      const creators = await db.collection('users')
        .find({ id: { $in: creatorIds } })
        .project({ passwordHash: 0 })
        .toArray();
      
      const enrichedSubs = subscriptions.map(sub => ({
        ...sub,
        creator: creators.find(c => c.id === sub.creatorId),
      }));
      
      return jsonResponse({ subscriptions: enrichedSubs });
    }
    
    // Route: GET /api/messages/:conversationId
    if (pathSegments[0] === 'messages' && pathSegments[1]) {
      const messages = await db.collection('messages')
        .find({ conversationId: pathSegments[1] })
        .sort({ createdAt: 1 })
        .toArray();
      
      return jsonResponse({ messages });
    }
    
    // Route: GET /api/conversations/:userId
    if (pathSegments[0] === 'conversations' && pathSegments[1]) {
      const userId = pathSegments[1];
      const conversations = await db.collection('conversations')
        .find({ participants: userId })
        .sort({ lastMessageAt: -1 })
        .toArray();
      
      // Get participant details
      const allParticipants = [...new Set(conversations.flatMap(c => c.participants))];
      const users = await db.collection('users')
        .find({ id: { $in: allParticipants } })
        .project({ passwordHash: 0 })
        .toArray();
      
      const enrichedConvos = conversations.map(convo => ({
        ...convo,
        participantDetails: users.filter(u => convo.participants.includes(u.id)),
      }));
      
      return jsonResponse({ conversations: enrichedConvos });
    }
    
    // Route: GET /api/user/:id
    if (pathSegments[0] === 'user' && pathSegments[1]) {
      const user = await db.collection('users').findOne(
        { id: pathSegments[1] },
        { projection: { passwordHash: 0 } }
      );
      
      if (!user) {
        return jsonResponse({ error: 'User not found' }, 404);
      }
      
      return jsonResponse({ user });
    }
    
    // Route: GET /api/stats/:creatorId
    if (pathSegments[0] === 'stats' && pathSegments[1]) {
      const creatorId = pathSegments[1];
      
      const [subscriberCount, totalEarnings, postCount, tipCount] = await Promise.all([
        db.collection('subscriptions').countDocuments({ creatorId, status: 'active' }),
        db.collection('transactions').aggregate([
          { $match: { creatorId, status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$creatorAmount' } } }
        ]).toArray(),
        db.collection('posts').countDocuments({ creatorId }),
        db.collection('tips').countDocuments({ creatorId }),
      ]);
      
      return jsonResponse({
        stats: {
          subscriberCount,
          totalEarnings: totalEarnings[0]?.total || 0,
          postCount,
          tipCount,
        }
      });
    }
    
    // Route: GET /api/earnings/:creatorId
    if (pathSegments[0] === 'earnings' && pathSegments[1]) {
      const creatorId = pathSegments[1];
      const period = url.searchParams.get('period') || '30'; // days
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(period));
      
      const earnings = await db.collection('transactions')
        .find({
          creatorId,
          status: 'completed',
          createdAt: { $gte: startDate.toISOString() }
        })
        .sort({ createdAt: -1 })
        .toArray();
      
      return jsonResponse({ earnings });
    }
    
    return jsonResponse({ error: 'Route not found' }, 404);
  } catch (error) {
    console.error('GET Error:', error);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function POST(request, { params }) {
  try {
    const db = await getDb();
    const pathSegments = params.path || [];
    
    // Route: POST /api/auth/register
    if (pathSegments[0] === 'auth' && pathSegments[1] === 'register') {
      const body = await request.json();
      const { email, password, username, displayName, isCreator } = body;
      
      if (!email || !password || !username) {
        return jsonResponse({ error: 'Email, password and username required' }, 400);
      }
      
      // Check if user exists
      const existingUser = await db.collection('users').findOne({
        $or: [{ email }, { username }]
      });
      
      if (existingUser) {
        return jsonResponse({ error: 'Email or username already exists' }, 409);
      }
      
      const userId = uuidv4();
      const user = {
        id: userId,
        email,
        username: username.toLowerCase(),
        displayName: displayName || username,
        passwordHash: hashPassword(password),
        isCreator: isCreator || false,
        subscriptionPrice: isCreator ? 9.99 : null,
        bio: '',
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        bannerUrl: '',
        subscriberCount: 0,
        postCount: 0,
        totalEarnings: 0,
        isVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await db.collection('users').insertOne(user);
      
      const token = generateToken();
      await db.collection('sessions').insertOne({
        id: uuidv4(),
        userId,
        token,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      
      const { passwordHash, ...safeUser } = user;
      return jsonResponse({ user: safeUser, token }, 201);
    }
    
    // Route: POST /api/auth/login
    if (pathSegments[0] === 'auth' && pathSegments[1] === 'login') {
      const body = await request.json();
      const { email, password } = body;
      
      if (!email || !password) {
        return jsonResponse({ error: 'Email and password required' }, 400);
      }
      
      const user = await db.collection('users').findOne({ email });
      
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return jsonResponse({ error: 'Invalid credentials' }, 401);
      }
      
      const token = generateToken();
      await db.collection('sessions').insertOne({
        id: uuidv4(),
        userId: user.id,
        token,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      
      const { passwordHash, ...safeUser } = user;
      return jsonResponse({ user: safeUser, token });
    }
    
    // Route: POST /api/auth/magic-link
    if (pathSegments[0] === 'auth' && pathSegments[1] === 'magic-link') {
      const body = await request.json();
      const { email } = body;
      
      if (!email) {
        return jsonResponse({ error: 'Email required' }, 400);
      }
      
      const user = await db.collection('users').findOne({ email });
      
      if (!user) {
        // Don't reveal if user exists
        return jsonResponse({ message: 'If account exists, magic link sent' });
      }
      
      const magicToken = uuidv4();
      await db.collection('magicLinks').insertOne({
        id: uuidv4(),
        userId: user.id,
        token: magicToken,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 min
        used: false,
      });
      
      // In production, send email here
      // For MVP, return the token (mock)
      return jsonResponse({ 
        message: 'Magic link sent (mocked)',
        magicToken: magicToken, // Remove in production
      });
    }
    
    // Route: POST /api/auth/verify-magic
    if (pathSegments[0] === 'auth' && pathSegments[1] === 'verify-magic') {
      const body = await request.json();
      const { token: magicToken } = body;
      
      const magicLink = await db.collection('magicLinks').findOne({
        token: magicToken,
        used: false,
        expiresAt: { $gt: new Date().toISOString() }
      });
      
      if (!magicLink) {
        return jsonResponse({ error: 'Invalid or expired magic link' }, 400);
      }
      
      await db.collection('magicLinks').updateOne(
        { id: magicLink.id },
        { $set: { used: true } }
      );
      
      const user = await db.collection('users').findOne({ id: magicLink.userId });
      const sessionToken = generateToken();
      
      await db.collection('sessions').insertOne({
        id: uuidv4(),
        userId: user.id,
        token: sessionToken,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      
      const { passwordHash, ...safeUser } = user;
      return jsonResponse({ user: safeUser, token: sessionToken });
    }
    
    // Route: POST /api/posts
    if (pathSegments[0] === 'posts' && !pathSegments[1]) {
      const body = await request.json();
      const { creatorId, content, mediaUrls, isPremium, price, previewUrl } = body;
      
      if (!creatorId || !content) {
        return jsonResponse({ error: 'Creator ID and content required' }, 400);
      }
      
      const postId = uuidv4();
      const post = {
        id: postId,
        creatorId,
        content,
        mediaUrls: mediaUrls || [],
        isPremium: isPremium || false,
        price: price || 0,
        previewUrl: previewUrl || null,
        likeCount: 0,
        commentCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await db.collection('posts').insertOne(post);
      await db.collection('users').updateOne(
        { id: creatorId },
        { $inc: { postCount: 1 } }
      );
      
      return jsonResponse({ post }, 201);
    }
    
    // Route: POST /api/subscribe
    if (pathSegments[0] === 'subscribe') {
      const body = await request.json();
      const { subscriberId, creatorId } = body;
      
      if (!subscriberId || !creatorId) {
        return jsonResponse({ error: 'Subscriber and creator IDs required' }, 400);
      }
      
      // Check if already subscribed
      const existing = await db.collection('subscriptions').findOne({
        subscriberId,
        creatorId,
        status: 'active'
      });
      
      if (existing) {
        return jsonResponse({ error: 'Already subscribed' }, 409);
      }
      
      const creator = await db.collection('users').findOne({ id: creatorId });
      if (!creator) {
        return jsonResponse({ error: 'Creator not found' }, 404);
      }
      
      const subscriptionId = uuidv4();
      const subscription = {
        id: subscriptionId,
        subscriberId,
        creatorId,
        price: creator.subscriptionPrice || 9.99,
        status: 'active',
        startDate: new Date().toISOString(),
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };
      
      // Create transaction (mocked payment)
      const transactionId = uuidv4();
      const platformFee = subscription.price * 0.2;
      const creatorAmount = subscription.price * 0.8;
      
      const transaction = {
        id: transactionId,
        type: 'subscription',
        subscriberId,
        creatorId,
        subscriptionId,
        amount: subscription.price,
        platformFee,
        creatorAmount,
        currency: 'EUR',
        status: 'completed', // Mocked as successful
        paymentProvider: 'mock',
        createdAt: new Date().toISOString(),
      };
      
      await db.collection('subscriptions').insertOne(subscription);
      await db.collection('transactions').insertOne(transaction);
      await db.collection('users').updateOne(
        { id: creatorId },
        { 
          $inc: { 
            subscriberCount: 1,
            totalEarnings: creatorAmount 
          } 
        }
      );
      
      return jsonResponse({ subscription, transaction }, 201);
    }
    
    // Route: POST /api/unsubscribe
    if (pathSegments[0] === 'unsubscribe') {
      const body = await request.json();
      const { subscriberId, creatorId } = body;
      
      const result = await db.collection('subscriptions').updateOne(
        { subscriberId, creatorId, status: 'active' },
        { $set: { status: 'cancelled', cancelledAt: new Date().toISOString() } }
      );
      
      if (result.modifiedCount === 0) {
        return jsonResponse({ error: 'No active subscription found' }, 404);
      }
      
      await db.collection('users').updateOne(
        { id: creatorId },
        { $inc: { subscriberCount: -1 } }
      );
      
      return jsonResponse({ message: 'Unsubscribed successfully' });
    }
    
    // Route: POST /api/tips
    if (pathSegments[0] === 'tips') {
      const body = await request.json();
      const { senderId, creatorId, amount, message } = body;
      
      if (!senderId || !creatorId || !amount) {
        return jsonResponse({ error: 'Sender, creator and amount required' }, 400);
      }
      
      const tipId = uuidv4();
      const platformFee = amount * 0.2;
      const creatorAmount = amount * 0.8;
      
      const tip = {
        id: tipId,
        senderId,
        creatorId,
        amount,
        message: message || '',
        createdAt: new Date().toISOString(),
      };
      
      const transaction = {
        id: uuidv4(),
        type: 'tip',
        senderId,
        creatorId,
        tipId,
        amount,
        platformFee,
        creatorAmount,
        currency: 'EUR',
        status: 'completed',
        paymentProvider: 'mock',
        createdAt: new Date().toISOString(),
      };
      
      await db.collection('tips').insertOne(tip);
      await db.collection('transactions').insertOne(transaction);
      await db.collection('users').updateOne(
        { id: creatorId },
        { $inc: { totalEarnings: creatorAmount } }
      );
      
      return jsonResponse({ tip, transaction }, 201);
    }
    
    // Route: POST /api/messages
    if (pathSegments[0] === 'messages') {
      const body = await request.json();
      const { senderId, receiverId, content, isPaid, price } = body;
      
      if (!senderId || !receiverId || !content) {
        return jsonResponse({ error: 'Sender, receiver and content required' }, 400);
      }
      
      // Find or create conversation
      let conversation = await db.collection('conversations').findOne({
        participants: { $all: [senderId, receiverId] }
      });
      
      if (!conversation) {
        conversation = {
          id: uuidv4(),
          participants: [senderId, receiverId],
          lastMessageAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };
        await db.collection('conversations').insertOne(conversation);
      }
      
      const messageId = uuidv4();
      const message = {
        id: messageId,
        conversationId: conversation.id,
        senderId,
        receiverId,
        content,
        isPaid: isPaid || false,
        price: price || 0,
        read: false,
        createdAt: new Date().toISOString(),
      };
      
      await db.collection('messages').insertOne(message);
      await db.collection('conversations').updateOne(
        { id: conversation.id },
        { $set: { lastMessageAt: message.createdAt, lastMessage: content } }
      );
      
      return jsonResponse({ message, conversationId: conversation.id }, 201);
    }
    
    // Route: POST /api/upload
    if (pathSegments[0] === 'upload') {
      const formData = await request.formData();
      const file = formData.get('file');
      const userId = formData.get('userId');
      
      if (!file) {
        return jsonResponse({ error: 'No file provided' }, 400);
      }
      
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const ext = file.name.split('.').pop();
      const filename = `${uuidv4()}.${ext}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, filename), buffer);
      
      const fileUrl = `/uploads/${filename}`;
      
      return jsonResponse({ url: fileUrl, filename }, 201);
    }
    
    // Route: POST /api/like
    if (pathSegments[0] === 'like') {
      const body = await request.json();
      const { userId, postId } = body;
      
      const existing = await db.collection('likes').findOne({ userId, postId });
      
      if (existing) {
        await db.collection('likes').deleteOne({ userId, postId });
        await db.collection('posts').updateOne(
          { id: postId },
          { $inc: { likeCount: -1 } }
        );
        return jsonResponse({ liked: false });
      } else {
        await db.collection('likes').insertOne({
          id: uuidv4(),
          userId,
          postId,
          createdAt: new Date().toISOString(),
        });
        await db.collection('posts').updateOne(
          { id: postId },
          { $inc: { likeCount: 1 } }
        );
        return jsonResponse({ liked: true });
      }
    }
    
    // Route: POST /api/report
    if (pathSegments[0] === 'report') {
      const body = await request.json();
      const { reporterId, targetId, targetType, reason } = body;
      
      const report = {
        id: uuidv4(),
        reporterId,
        targetId,
        targetType, // 'user', 'post', 'message'
        reason,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      
      await db.collection('reports').insertOne(report);
      
      return jsonResponse({ report }, 201);
    }
    
    return jsonResponse({ error: 'Route not found' }, 404);
  } catch (error) {
    console.error('POST Error:', error);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function PUT(request, { params }) {
  try {
    const db = await getDb();
    const pathSegments = params.path || [];
    const body = await request.json();
    
    // Route: PUT /api/user/:id
    if (pathSegments[0] === 'user' && pathSegments[1]) {
      const userId = pathSegments[1];
      const { displayName, bio, avatarUrl, bannerUrl, subscriptionPrice, isCreator, subscriberCount, totalEarnings, isVerified } = body;
      
      const updateData = {
        updatedAt: new Date().toISOString(),
      };
      
      if (displayName !== undefined) updateData.displayName = displayName;
      if (bio !== undefined) updateData.bio = bio;
      if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;
      if (bannerUrl !== undefined) updateData.bannerUrl = bannerUrl;
      if (subscriptionPrice !== undefined) updateData.subscriptionPrice = subscriptionPrice;
      if (isCreator !== undefined) updateData.isCreator = isCreator;
      if (subscriberCount !== undefined) updateData.subscriberCount = subscriberCount;
      if (totalEarnings !== undefined) updateData.totalEarnings = totalEarnings;
      if (isVerified !== undefined) updateData.isVerified = isVerified;
      
      const result = await db.collection('users').findOneAndUpdate(
        { id: userId },
        { $set: updateData },
        { returnDocument: 'after', projection: { passwordHash: 0 } }
      );
      
      if (!result) {
        return jsonResponse({ error: 'User not found' }, 404);
      }
      
      return jsonResponse({ user: result });
    }
    
    // Route: PUT /api/posts/:id
    if (pathSegments[0] === 'posts' && pathSegments[1]) {
      const postId = pathSegments[1];
      const { content, mediaUrls, isPremium, price } = body;
      
      const updateData = {
        updatedAt: new Date().toISOString(),
      };
      
      if (content !== undefined) updateData.content = content;
      if (mediaUrls !== undefined) updateData.mediaUrls = mediaUrls;
      if (isPremium !== undefined) updateData.isPremium = isPremium;
      if (price !== undefined) updateData.price = price;
      
      const result = await db.collection('posts').findOneAndUpdate(
        { id: postId },
        { $set: updateData },
        { returnDocument: 'after' }
      );
      
      if (!result) {
        return jsonResponse({ error: 'Post not found' }, 404);
      }
      
      return jsonResponse({ post: result });
    }
    
    return jsonResponse({ error: 'Route not found' }, 404);
  } catch (error) {
    console.error('PUT Error:', error);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await getDb();
    const pathSegments = params.path || [];
    
    // Route: DELETE /api/posts/:id
    if (pathSegments[0] === 'posts' && pathSegments[1]) {
      const postId = pathSegments[1];
      
      const post = await db.collection('posts').findOne({ id: postId });
      if (!post) {
        return jsonResponse({ error: 'Post not found' }, 404);
      }
      
      await db.collection('posts').deleteOne({ id: postId });
      await db.collection('users').updateOne(
        { id: post.creatorId },
        { $inc: { postCount: -1 } }
      );
      
      return jsonResponse({ message: 'Post deleted' });
    }
    
    // Route: DELETE /api/messages/:id
    if (pathSegments[0] === 'messages' && pathSegments[1]) {
      await db.collection('messages').deleteOne({ id: pathSegments[1] });
      return jsonResponse({ message: 'Message deleted' });
    }
    
    return jsonResponse({ error: 'Route not found' }, 404);
  } catch (error) {
    console.error('DELETE Error:', error);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}
