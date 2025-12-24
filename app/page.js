'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { 
  Home, Search, Bell, Mail, User, Settings, LogOut, Heart, MessageCircle, 
  Share2, Lock, Unlock, Crown, Star, TrendingUp, DollarSign, Upload, 
  Image, Video, Camera, Send, Menu, X, ChevronRight, ChevronDown, 
  Globe, Check, Eye, EyeOff, CreditCard, Gift, Users, BarChart3,
  Plus, Sparkles, Shield, Zap, Play, Bookmark, MoreHorizontal, Flag
} from 'lucide-react';
import { translations, getTranslation } from '@/lib/translations';

// Language selector
const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
];

export default function App() {
  // State
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState('fr');
  const [creators, setCreators] = useState([]);
  const [posts, setPosts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Auth state
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', username: '', displayName: '', isCreator: false });
  
  // Translation helper
  const t = useCallback((key) => getTranslation(language, key), [language]);
  
  // Load user from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('fanhub_user');
    const savedToken = localStorage.getItem('fanhub_token');
    const savedLang = localStorage.getItem('fanhub_language');
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setCurrentPage('home');
    }
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);
  
  // Save language preference
  useEffect(() => {
    localStorage.setItem('fanhub_language', language);
  }, [language]);
  
  // Fetch creators
  useEffect(() => {
    if (currentPage === 'home' || currentPage === 'explore') {
      fetchCreators();
    }
  }, [currentPage]);
  
  // Fetch posts
  useEffect(() => {
    if (user && (currentPage === 'home' || currentPage === 'feed')) {
      fetchPosts();
    }
  }, [user, currentPage]);
  
  // Fetch subscriptions
  useEffect(() => {
    if (user) {
      fetchSubscriptions();
    }
  }, [user]);
  
  // Fetch stats for creators
  useEffect(() => {
    if (user?.isCreator && currentPage === 'dashboard') {
      fetchStats();
    }
  }, [user, currentPage]);
  
  // API Functions
  const fetchCreators = async () => {
    try {
      const res = await fetch('/api/creators?limit=20');
      const data = await res.json();
      setCreators(data.creators || []);
    } catch (error) {
      console.error('Error fetching creators:', error);
    }
  };
  
  const fetchPosts = async () => {
    try {
      const res = await fetch(`/api/posts?userId=${user?.id || ''}&limit=50`);
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };
  
  const fetchSubscriptions = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/subscriptions/${user.id}`);
      const data = await res.json();
      setSubscriptions(data.subscriptions || []);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  };
  
  const fetchStats = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/stats/${user.id}`);
      const data = await res.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };
  
  const fetchConversations = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/conversations/${user.id}`);
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };
  
  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('fanhub_user', JSON.stringify(data.user));
        localStorage.setItem('fanhub_token', data.token);
        setUser(data.user);
        setCurrentPage('home');
      } else {
        alert(data.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Auth error:', error);
      alert('An error occurred');
    }
    
    setLoading(false);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('fanhub_user');
    localStorage.removeItem('fanhub_token');
    setUser(null);
    setCurrentPage('landing');
  };
  
  const handleSubscribe = async (creatorId) => {
    if (!user) {
      setCurrentPage('auth');
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriberId: user.id, creatorId }),
      });
      
      if (res.ok) {
        await fetchSubscriptions();
        alert(t('success') + '! ' + t('subscribed'));
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (error) {
      console.error('Subscribe error:', error);
    }
    setLoading(false);
  };
  
  const handleSendTip = async (creatorId, amount, message = '') => {
    if (!user) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId: user.id, creatorId, amount, message }),
      });
      
      if (res.ok) {
        alert(t('thankYou'));
      }
    } catch (error) {
      console.error('Tip error:', error);
    }
    setLoading(false);
  };
  
  const handleLike = async (postId) => {
    if (!user) return;
    
    try {
      const res = await fetch('/api/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, postId }),
      });
      
      if (res.ok) {
        await fetchPosts();
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };
  
  const handleCreatePost = async (postData) => {
    if (!user?.isCreator) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorId: user.id, ...postData }),
      });
      
      if (res.ok) {
        await fetchPosts();
      }
    } catch (error) {
      console.error('Create post error:', error);
    }
    setLoading(false);
  };
  
  const handleUpdateProfile = async (profileData) => {
    if (!user) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        localStorage.setItem('fanhub_user', JSON.stringify(data.user));
      }
    } catch (error) {
      console.error('Update profile error:', error);
    }
    setLoading(false);
  };
  
  const isSubscribed = (creatorId) => {
    return subscriptions.some(sub => sub.creatorId === creatorId);
  };
  
  // Components
  
  // Landing Page
  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-indigo-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">FanHub</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <button className="text-white/80 hover:text-white transition">{t('forCreators')}</button>
            <button className="text-white/80 hover:text-white transition">{t('forFans')}</button>
            <LanguageSelector />
          </nav>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="text-white" onClick={() => { setAuthMode('login'); setCurrentPage('auth'); }}>
              {t('login')}
            </Button>
            <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700" onClick={() => { setAuthMode('register'); setCurrentPage('auth'); }}>
              {t('getStarted')}
            </Button>
          </div>
        </div>
      </header>
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center">
          <Badge className="mb-6 bg-pink-500/20 text-pink-300 border-pink-500/30">
            <Sparkles className="w-4 h-4 mr-2" />
            Premium Content Platform
          </Badge>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            {t('heroTitle')}
          </h1>
          
          <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
            {t('heroSubtitle')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button size="lg" className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-lg px-8" onClick={() => { setAuthMode('register'); setCurrentPage('auth'); }}>
              {t('getStarted')}
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8">
              {t('forCreators')}
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">10K+</div>
              <div className="text-white/60">Creators</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">500K+</div>
              <div className="text-white/60">Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">€5M+</div>
              <div className="text-white/60">Earnings</div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 px-4 bg-black/20">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-16">
            {t('forCreators')} & {t('forFans')}
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* For Creators */}
            <Card className="bg-gradient-to-br from-pink-500/10 to-purple-500/10 border-pink-500/20 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
                    <Crown className="w-6 h-6 text-pink-400" />
                  </div>
                  {t('forCreators')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FeatureItem icon={<DollarSign className="w-5 h-5" />} text={t('earnMoney')} />
                <FeatureItem icon={<Users className="w-5 h-5" />} text={t('buildCommunity')} />
                <FeatureItem icon={<Video className="w-5 h-5" />} text={t('goLive')} />
                <FeatureItem icon={<Shield className="w-5 h-5" />} text="80% revenue share" />
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-pink-500 hover:bg-pink-600" onClick={() => { setAuthForm(prev => ({ ...prev, isCreator: true })); setAuthMode('register'); setCurrentPage('auth'); }}>
                  {t('becomeCreator')}
                </Button>
              </CardFooter>
            </Card>
            
            {/* For Fans */}
            <Card className="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border-purple-500/20 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-purple-400" />
                  </div>
                  {t('forFans')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FeatureItem icon={<Lock className="w-5 h-5" />} text={t('accessExclusive')} />
                <FeatureItem icon={<Heart className="w-5 h-5" />} text={t('supportCreators')} />
                <FeatureItem icon={<MessageCircle className="w-5 h-5" />} text={t('directConnection')} />
                <FeatureItem icon={<Gift className="w-5 h-5" />} text={t('sendTip')} />
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-purple-500 hover:bg-purple-600" onClick={() => { setAuthMode('register'); setCurrentPage('auth'); }}>
                  {t('getStarted')}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/10">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">FanHub</span>
            </div>
            
            <div className="flex items-center gap-6 text-white/60">
              <button className="hover:text-white transition">{t('terms')}</button>
              <button className="hover:text-white transition">{t('privacy')}</button>
              <button className="hover:text-white transition">{t('support')}</button>
              <button className="hover:text-white transition">{t('contact')}</button>
            </div>
            
            <LanguageSelector />
          </div>
          
          <div className="text-center text-white/40 mt-8">
            © 2025 FanHub. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
  
  // Language Selector Component
  const LanguageSelector = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="text-white/80 hover:text-white">
          <Globe className="w-4 h-4 mr-2" />
          {languages.find(l => l.code === language)?.flag}
          <ChevronDown className="w-4 h-4 ml-2" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {languages.map(lang => (
          <DropdownMenuItem key={lang.code} onClick={() => setLanguage(lang.code)}>
            <span className="mr-2">{lang.flag}</span>
            {lang.name}
            {language === lang.code && <Check className="w-4 h-4 ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
  
  // Feature Item Component
  const FeatureItem = ({ icon, text }) => (
    <div className="flex items-center gap-3 text-white/80">
      <div className="text-pink-400">{icon}</div>
      <span>{text}</span>
    </div>
  );
  
  // Auth Page
  const AuthPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-indigo-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border-white/20">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-white">
            {authMode === 'login' ? t('login') : t('createAccount')}
          </CardTitle>
          <CardDescription className="text-white/60">
            {authMode === 'login' ? t('noAccount') : t('alreadyHaveAccount')}
            <button 
              className="text-pink-400 ml-2 hover:underline"
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            >
              {authMode === 'login' ? t('register') : t('login')}
            </button>
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <Label className="text-white/80">{t('username')}</Label>
                  <Input 
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    placeholder="@username"
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label className="text-white/80">{t('displayName')}</Label>
                  <Input 
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    placeholder="Your Name"
                    value={authForm.displayName}
                    onChange={(e) => setAuthForm({ ...authForm, displayName: e.target.value })}
                  />
                </div>
              </>
            )}
            
            <div>
              <Label className="text-white/80">{t('email')}</Label>
              <Input 
                type="email"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                placeholder="email@example.com"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                required
              />
            </div>
            
            <div>
              <Label className="text-white/80">{t('password')}</Label>
              <Input 
                type="password"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                placeholder="••••••••"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                required
              />
            </div>
            
            {authMode === 'register' && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-pink-500/10 border border-pink-500/20">
                <Switch 
                  checked={authForm.isCreator}
                  onCheckedChange={(checked) => setAuthForm({ ...authForm, isCreator: checked })}
                />
                <div>
                  <div className="text-white font-medium flex items-center gap-2">
                    <Crown className="w-4 h-4 text-pink-400" />
                    {t('becomeCreator')}
                  </div>
                  <div className="text-white/60 text-sm">{t('earnMoney')}</div>
                </div>
              </div>
            )}
            
            <Button type="submit" className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700" disabled={loading}>
              {loading ? t('loading') : (authMode === 'login' ? t('login') : t('createAccount'))}
            </Button>
          </form>
          
          {authMode === 'login' && (
            <div className="mt-4 text-center">
              <button className="text-pink-400 hover:underline text-sm">
                {t('forgotPassword')}
              </button>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="justify-center">
          <button className="text-white/60 hover:text-white text-sm" onClick={() => setCurrentPage('landing')}>
            ← {t('home')}
          </button>
        </CardFooter>
      </Card>
    </div>
  );
  
  // Main App Layout
  const MainLayout = ({ children }) => (
    <div className="min-h-screen bg-gray-950">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-lg border-b border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">FanHub</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-white">
              <Bell className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-gray-900/95 pt-16">
          <nav className="p-4 space-y-2">
            {navItems.map(item => (
              <button
                key={item.page}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  currentPage === item.page 
                    ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
                onClick={() => { setCurrentPage(item.page); setMobileMenuOpen(false); }}
              >
                {item.icon}
                <span>{t(item.label)}</span>
              </button>
            ))}
            <Separator className="bg-gray-800 my-4" />
            <button
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5" />
              <span>{t('logout')}</span>
            </button>
          </nav>
        </div>
      )}
      
      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 bg-gray-900 border-r border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">FanHub</span>
          </div>
          
          <nav className="flex-1 space-y-2">
            {navItems.map(item => (
              <button
                key={item.page}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  currentPage === item.page 
                    ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
                onClick={() => setCurrentPage(item.page)}
              >
                {item.icon}
                <span>{t(item.label)}</span>
              </button>
            ))}
          </nav>
          
          {/* User Card */}
          <div className="mt-auto">
            <LanguageSelector />
            <Separator className="bg-gray-800 my-4" />
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50">
              <Avatar>
                <AvatarImage src={user?.avatarUrl} />
                <AvatarFallback>{user?.displayName?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="text-white font-medium truncate">{user?.displayName}</div>
                <div className="text-gray-400 text-sm truncate">@{user?.username}</div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-gray-400">
                    <MoreHorizontal className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setCurrentPage('profile')}>
                    <User className="w-4 h-4 mr-2" />
                    {t('profile')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                    <Settings className="w-4 h-4 mr-2" />
                    {t('settings')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-400">
                    <LogOut className="w-4 h-4 mr-2" />
                    {t('logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </aside>
        
        {/* Main Content */}
        <main className="flex-1 lg:ml-64 min-h-screen pt-16 lg:pt-0">
          {children}
        </main>
      </div>
      
      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-lg border-t border-gray-800 px-2 py-2">
        <div className="flex justify-around">
          {mobileNavItems.map(item => (
            <button
              key={item.page}
              className={`flex flex-col items-center p-2 rounded-xl transition ${
                currentPage === item.page ? 'text-pink-500' : 'text-gray-400'
              }`}
              onClick={() => setCurrentPage(item.page)}
            >
              {item.icon}
              <span className="text-xs mt-1">{t(item.label)}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
  
  const navItems = [
    { page: 'home', label: 'home', icon: <Home className="w-5 h-5" /> },
    { page: 'explore', label: 'explore', icon: <Search className="w-5 h-5" /> },
    { page: 'messages', label: 'messages', icon: <Mail className="w-5 h-5" /> },
    { page: 'notifications', label: 'notifications', icon: <Bell className="w-5 h-5" /> },
    ...(user?.isCreator ? [{ page: 'dashboard', label: 'creatorDashboard', icon: <BarChart3 className="w-5 h-5" /> }] : []),
    { page: 'profile', label: 'profile', icon: <User className="w-5 h-5" /> },
  ];
  
  const mobileNavItems = [
    { page: 'home', label: 'home', icon: <Home className="w-5 h-5" /> },
    { page: 'explore', label: 'explore', icon: <Search className="w-5 h-5" /> },
    ...(user?.isCreator ? [{ page: 'dashboard', label: 'dashboard', icon: <BarChart3 className="w-5 h-5" /> }] : []),
    { page: 'messages', label: 'messages', icon: <Mail className="w-5 h-5" /> },
    { page: 'profile', label: 'profile', icon: <User className="w-5 h-5" /> },
  ];
  
  // Home/Feed Page
  const HomePage = () => (
    <MainLayout>
      <div className="max-w-2xl mx-auto p-4 pb-20 lg:pb-4">
        <h1 className="text-2xl font-bold text-white mb-6">{t('home')}</h1>
        
        {/* Create Post (for creators) */}
        {user?.isCreator && <CreatePostCard onPost={handleCreatePost} t={t} />}
        
        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.length === 0 ? (
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="py-12 text-center">
                <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h3 className="text-white font-medium mb-2">{t('noResults')}</h3>
                <p className="text-gray-400 mb-4">{t('explore')} creators to see their posts</p>
                <Button onClick={() => setCurrentPage('explore')}>
                  {t('explore')}
                </Button>
              </CardContent>
            </Card>
          ) : (
            posts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onLike={handleLike}
                onSubscribe={handleSubscribe}
                isSubscribed={isSubscribed(post.creatorId)}
                t={t}
              />
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
  
  // Explore Page
  const ExplorePage = () => (
    <MainLayout>
      <div className="max-w-6xl mx-auto p-4 pb-20 lg:pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">{t('explore')}</h1>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              className="pl-10 bg-gray-900 border-gray-800 text-white"
              placeholder={t('searchCreators')}
            />
          </div>
        </div>
        
        {/* Featured Creators */}
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" />
          Featured Creators
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {creators.map(creator => (
            <CreatorCard 
              key={creator.id} 
              creator={creator} 
              onSubscribe={handleSubscribe}
              isSubscribed={isSubscribed(creator.id)}
              onViewProfile={() => { setSelectedCreator(creator); setCurrentPage('creator-profile'); }}
              t={t}
            />
          ))}
        </div>
        
        {creators.length === 0 && (
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-white font-medium mb-2">No creators yet</h3>
              <p className="text-gray-400">{t('becomeCreator')} to be the first!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
  
  // Creator Dashboard
  const DashboardPage = () => (
    <MainLayout>
      <div className="max-w-6xl mx-auto p-4 pb-20 lg:pb-4">
        <h1 className="text-2xl font-bold text-white mb-6">{t('creatorDashboard')}</h1>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard 
            icon={<Users className="w-6 h-6" />}
            label={t('subscribers')}
            value={stats?.subscriberCount || 0}
            color="pink"
          />
          <StatCard 
            icon={<DollarSign className="w-6 h-6" />}
            label={t('earnings')}
            value={`€${(stats?.totalEarnings || 0).toFixed(2)}`}
            color="green"
          />
          <StatCard 
            icon={<Image className="w-6 h-6" />}
            label={t('posts')}
            value={stats?.postCount || 0}
            color="blue"
          />
          <StatCard 
            icon={<Gift className="w-6 h-6" />}
            label="Tips"
            value={stats?.tipCount || 0}
            color="purple"
          />
        </div>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-pink-500" />
                {t('uploadContent')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CreatePostCard onPost={handleCreatePost} t={t} expanded />
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-500" />
                {t('subscriptionPrice')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-gray-400">{t('monthlySubscription')}</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-2xl font-bold text-white">€{user?.subscriptionPrice || 9.99}</span>
                    <span className="text-gray-400">{t('perMonth')}</span>
                  </div>
                </div>
                <EditPriceDialog user={user} onUpdate={handleUpdateProfile} t={t} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
  
  // Messages Page
  const MessagesPage = () => {
    useEffect(() => {
      fetchConversations();
    }, []);
    
    return (
      <MainLayout>
        <div className="max-w-4xl mx-auto p-4 pb-20 lg:pb-4">
          <h1 className="text-2xl font-bold text-white mb-6">{t('messages')}</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Conversations List */}
            <Card className="bg-gray-900 border-gray-800 lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-white text-lg">Conversations</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[60vh]">
                  {conversations.length === 0 ? (
                    <div className="p-4 text-center text-gray-400">
                      No conversations yet
                    </div>
                  ) : (
                    conversations.map(convo => (
                      <button
                        key={convo.id}
                        className={`w-full flex items-center gap-3 p-4 hover:bg-gray-800 transition ${
                          selectedConversation?.id === convo.id ? 'bg-gray-800' : ''
                        }`}
                        onClick={() => setSelectedConversation(convo)}
                      >
                        <Avatar>
                          <AvatarImage src={convo.participantDetails?.find(p => p.id !== user?.id)?.avatarUrl} />
                          <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left min-w-0">
                          <div className="text-white font-medium truncate">
                            {convo.participantDetails?.find(p => p.id !== user?.id)?.displayName || 'User'}
                          </div>
                          <div className="text-gray-400 text-sm truncate">{convo.lastMessage}</div>
                        </div>
                      </button>
                    ))
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
            
            {/* Chat Area */}
            <Card className="bg-gray-900 border-gray-800 lg:col-span-2">
              {selectedConversation ? (
                <ChatWindow conversation={selectedConversation} user={user} t={t} />
              ) : (
                <CardContent className="flex items-center justify-center h-[60vh]">
                  <div className="text-center">
                    <Mail className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">Select a conversation</p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </MainLayout>
    );
  };
  
  // Profile Page
  const ProfilePage = () => (
    <MainLayout>
      <div className="max-w-4xl mx-auto pb-20 lg:pb-4">
        {/* Banner */}
        <div className="h-48 bg-gradient-to-r from-pink-500 to-purple-600 relative">
          {user?.bannerUrl && (
            <img src={user.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
          )}
        </div>
        
        {/* Profile Info */}
        <div className="px-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-16 mb-6">
            <Avatar className="w-32 h-32 border-4 border-gray-950">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback className="text-4xl">{user?.displayName?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-white">{user?.displayName}</h1>
                {user?.isVerified && (
                  <Badge className="bg-blue-500">
                    <Check className="w-3 h-3" />
                  </Badge>
                )}
                {user?.isCreator && (
                  <Badge className="bg-pink-500">
                    <Crown className="w-3 h-3 mr-1" />
                    Creator
                  </Badge>
                )}
              </div>
              <p className="text-gray-400">@{user?.username}</p>
            </div>
            
            <EditProfileDialog user={user} onUpdate={handleUpdateProfile} t={t} />
          </div>
          
          {/* Bio */}
          {user?.bio && (
            <p className="text-white mb-6">{user.bio}</p>
          )}
          
          {/* Stats */}
          <div className="flex gap-6 mb-6">
            <div>
              <span className="text-white font-bold">{user?.subscriberCount || 0}</span>
              <span className="text-gray-400 ml-1">{t('subscribers')}</span>
            </div>
            <div>
              <span className="text-white font-bold">{user?.postCount || 0}</span>
              <span className="text-gray-400 ml-1">{t('posts')}</span>
            </div>
          </div>
          
          {/* My Posts */}
          <Tabs defaultValue="posts">
            <TabsList className="bg-gray-800">
              <TabsTrigger value="posts">{t('posts')}</TabsTrigger>
              <TabsTrigger value="photos">{t('photos')}</TabsTrigger>
              <TabsTrigger value="videos">{t('videos')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="posts" className="mt-4 space-y-4">
              {posts.filter(p => p.creatorId === user?.id).map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onLike={handleLike}
                  isOwner
                  t={t}
                />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
  
  // Creator Profile Page
  const CreatorProfilePage = () => {
    const [creatorPosts, setCreatorPosts] = useState([]);
    
    useEffect(() => {
      if (selectedCreator) {
        fetchCreatorPosts();
      }
    }, [selectedCreator]);
    
    const fetchCreatorPosts = async () => {
      const res = await fetch(`/api/posts?creatorId=${selectedCreator.id}&userId=${user?.id || ''}`);
      const data = await res.json();
      setCreatorPosts(data.posts || []);
    };
    
    if (!selectedCreator) {
      return (
        <MainLayout>
          <div className="flex items-center justify-center h-screen">
            <p className="text-gray-400">No creator selected</p>
          </div>
        </MainLayout>
      );
    }
    
    return (
      <MainLayout>
        <div className="max-w-4xl mx-auto pb-20 lg:pb-4">
          {/* Banner */}
          <div className="h-48 bg-gradient-to-r from-pink-500 to-purple-600 relative">
            {selectedCreator.bannerUrl && (
              <img src={selectedCreator.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
            )}
            <Button 
              variant="ghost" 
              className="absolute top-4 left-4 text-white bg-black/30"
              onClick={() => setCurrentPage('explore')}
            >
              ← Back
            </Button>
          </div>
          
          {/* Profile Info */}
          <div className="px-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-16 mb-6">
              <Avatar className="w-32 h-32 border-4 border-gray-950">
                <AvatarImage src={selectedCreator.avatarUrl} />
                <AvatarFallback className="text-4xl">{selectedCreator.displayName?.[0] || 'C'}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-white">{selectedCreator.displayName}</h1>
                  {selectedCreator.isVerified && (
                    <Badge className="bg-blue-500">
                      <Check className="w-3 h-3" />
                    </Badge>
                  )}
                </div>
                <p className="text-gray-400">@{selectedCreator.username}</p>
              </div>
              
              <div className="flex gap-2">
                {isSubscribed(selectedCreator.id) ? (
                  <Button variant="outline" className="border-pink-500 text-pink-500">
                    <Check className="w-4 h-4 mr-2" />
                    {t('subscribed')}
                  </Button>
                ) : (
                  <Button 
                    className="bg-gradient-to-r from-pink-500 to-purple-600"
                    onClick={() => handleSubscribe(selectedCreator.id)}
                  >
                    {t('subscribe')} - €{selectedCreator.subscriptionPrice}{t('perMonth')}
                  </Button>
                )}
                <TipDialog creator={selectedCreator} onTip={handleSendTip} t={t} />
              </div>
            </div>
            
            {/* Bio */}
            {selectedCreator.bio && (
              <p className="text-white mb-6">{selectedCreator.bio}</p>
            )}
            
            {/* Stats */}
            <div className="flex gap-6 mb-6">
              <div>
                <span className="text-white font-bold">{selectedCreator.subscriberCount || 0}</span>
                <span className="text-gray-400 ml-1">{t('subscribers')}</span>
              </div>
              <div>
                <span className="text-white font-bold">{selectedCreator.postCount || 0}</span>
                <span className="text-gray-400 ml-1">{t('posts')}</span>
              </div>
            </div>
            
            {/* Posts */}
            <div className="space-y-4">
              {creatorPosts.map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onLike={handleLike}
                  onSubscribe={() => handleSubscribe(selectedCreator.id)}
                  isSubscribed={isSubscribed(selectedCreator.id)}
                  t={t}
                />
              ))}
            </div>
          </div>
        </div>
      </MainLayout>
    );
  };
  
  // Helper Components
  
  const StatCard = ({ icon, label, value, color }) => {
    const colors = {
      pink: 'from-pink-500/20 to-pink-600/20 border-pink-500/30',
      green: 'from-green-500/20 to-green-600/20 border-green-500/30',
      blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
      purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
    };
    
    const iconColors = {
      pink: 'text-pink-400',
      green: 'text-green-400',
      blue: 'text-blue-400',
      purple: 'text-purple-400',
    };
    
    return (
      <Card className={`bg-gradient-to-br ${colors[color]} border`}>
        <CardContent className="p-4">
          <div className={`${iconColors[color]} mb-2`}>{icon}</div>
          <div className="text-2xl font-bold text-white">{value}</div>
          <div className="text-gray-400 text-sm">{label}</div>
        </CardContent>
      </Card>
    );
  };
  
  const CreatorCard = ({ creator, onSubscribe, isSubscribed, onViewProfile, t }) => (
    <Card className="bg-gray-900 border-gray-800 overflow-hidden hover:border-pink-500/50 transition cursor-pointer" onClick={onViewProfile}>
      <div className="h-24 bg-gradient-to-r from-pink-500/30 to-purple-500/30">
        {creator.bannerUrl && (
          <img src={creator.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
        )}
      </div>
      <CardContent className="pt-0 -mt-8">
        <Avatar className="w-16 h-16 border-4 border-gray-900">
          <AvatarImage src={creator.avatarUrl} />
          <AvatarFallback>{creator.displayName?.[0] || 'C'}</AvatarFallback>
        </Avatar>
        
        <div className="mt-2">
          <div className="flex items-center gap-2">
            <h3 className="text-white font-semibold">{creator.displayName}</h3>
            {creator.isVerified && (
              <Badge className="bg-blue-500 h-5 w-5 p-0 flex items-center justify-center">
                <Check className="w-3 h-3" />
              </Badge>
            )}
          </div>
          <p className="text-gray-400 text-sm">@{creator.username}</p>
        </div>
        
        {creator.bio && (
          <p className="text-gray-300 text-sm mt-2 line-clamp-2">{creator.bio}</p>
        )}
        
        <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
          <span>{creator.subscriberCount || 0} {t('subscribers')}</span>
          <span>{creator.postCount || 0} {t('posts')}</span>
        </div>
        
        <Button 
          className={`w-full mt-4 ${isSubscribed ? 'bg-gray-700' : 'bg-gradient-to-r from-pink-500 to-purple-600'}`}
          onClick={(e) => { e.stopPropagation(); onSubscribe(creator.id); }}
          disabled={isSubscribed}
        >
          {isSubscribed ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              {t('subscribed')}
            </>
          ) : (
            <>€{creator.subscriptionPrice || 9.99}{t('perMonth')}</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
  
  const PostCard = ({ post, onLike, onSubscribe, isSubscribed, isOwner, t }) => {
    const [creator, setCreator] = useState(null);
    
    useEffect(() => {
      fetchCreator();
    }, [post.creatorId]);
    
    const fetchCreator = async () => {
      const res = await fetch(`/api/creators/${post.creatorId}`);
      const data = await res.json();
      setCreator(data.creator);
    };
    
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={creator?.avatarUrl} />
              <AvatarFallback>{creator?.displayName?.[0] || 'C'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold">{creator?.displayName}</span>
                {post.isPremium && (
                  <Badge className="bg-pink-500/20 text-pink-400 border-pink-500/30">
                    <Lock className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                )}
              </div>
              <span className="text-gray-400 text-sm">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-gray-400">
                  <MoreHorizontal className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>
                  <Bookmark className="w-4 h-4 mr-2" />
                  Save
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Share2 className="w-4 h-4 mr-2" />
                  {t('share')}
                </DropdownMenuItem>
                {!isOwner && (
                  <DropdownMenuItem className="text-red-400">
                    <Flag className="w-4 h-4 mr-2" />
                    {t('report')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Content */}
          <p className="text-white mb-4">{post.content}</p>
          
          {/* Media */}
          {post.mediaUrls?.length > 0 && (
            <div className={`relative rounded-xl overflow-hidden ${post.isLocked ? 'blur-xl' : ''}`}>
              {post.mediaUrls[0]?.includes('video') ? (
                <video src={post.mediaUrls[0]} className="w-full" controls={!post.isLocked} />
              ) : (
                <img src={post.mediaUrls[0]} alt="Post media" className="w-full" />
              )}
              
              {post.isLocked && (
                <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center">
                  <Lock className="w-12 h-12 text-pink-500 mb-4" />
                  <p className="text-white font-semibold mb-2">{t('locked')}</p>
                  <Button 
                    className="bg-gradient-to-r from-pink-500 to-purple-600"
                    onClick={() => onSubscribe?.(post.creatorId)}
                  >
                    {t('subscribe')} - €{creator?.subscriptionPrice || 9.99}{t('perMonth')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
        
        <CardFooter className="border-t border-gray-800 pt-4">
          <div className="flex items-center gap-6">
            <button 
              className="flex items-center gap-2 text-gray-400 hover:text-pink-500 transition"
              onClick={() => onLike?.(post.id)}
            >
              <Heart className="w-5 h-5" />
              <span>{post.likeCount || 0}</span>
            </button>
            <button className="flex items-center gap-2 text-gray-400 hover:text-blue-500 transition">
              <MessageCircle className="w-5 h-5" />
              <span>{post.commentCount || 0}</span>
            </button>
            <button className="flex items-center gap-2 text-gray-400 hover:text-green-500 transition">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </CardFooter>
      </Card>
    );
  };
  
  const CreatePostCard = ({ onPost, t, expanded }) => {
    const [content, setContent] = useState('');
    const [isPremium, setIsPremium] = useState(false);
    const [price, setPrice] = useState(0);
    const [isOpen, setIsOpen] = useState(expanded || false);
    
    const handleSubmit = () => {
      if (!content.trim()) return;
      onPost({ content, isPremium, price, mediaUrls: [] });
      setContent('');
      setIsPremium(false);
      setPrice(0);
      setIsOpen(false);
    };
    
    if (!expanded && !isOpen) {
      return (
        <Card className="bg-gray-900 border-gray-800 mb-6 cursor-pointer hover:border-pink-500/50 transition" onClick={() => setIsOpen(true)}>
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user?.avatarUrl} />
                <AvatarFallback>{user?.displayName?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <span className="text-gray-400">What's on your mind?</span>
            </div>
          </CardContent>
        </Card>
      );
    }
    
    return (
      <Card className="bg-gray-900 border-gray-800 mb-6">
        <CardContent className="pt-6">
          <Textarea
            className="bg-gray-800 border-gray-700 text-white mb-4 min-h-[100px]"
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          
          <div className="flex items-center gap-4 mb-4">
            <Button variant="outline" size="sm" className="text-gray-400 border-gray-700">
              <Image className="w-4 h-4 mr-2" />
              Photo
            </Button>
            <Button variant="outline" size="sm" className="text-gray-400 border-gray-700">
              <Video className="w-4 h-4 mr-2" />
              Video
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Switch checked={isPremium} onCheckedChange={setIsPremium} />
              <Label className="text-gray-400">Premium content</Label>
              {isPremium && (
                <Input
                  type="number"
                  className="w-24 bg-gray-800 border-gray-700 text-white"
                  placeholder="Price"
                  value={price}
                  onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                />
              )}
            </div>
            
            <div className="flex gap-2">
              {!expanded && (
                <Button variant="ghost" onClick={() => setIsOpen(false)}>
                  {t('cancel')}
                </Button>
              )}
              <Button 
                className="bg-gradient-to-r from-pink-500 to-purple-600"
                onClick={handleSubmit}
                disabled={!content.trim()}
              >
                Post
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };
  
  const EditProfileDialog = ({ user, onUpdate, t }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({
      displayName: user?.displayName || '',
      bio: user?.bio || '',
      subscriptionPrice: user?.subscriptionPrice || 9.99,
    });
    
    const handleSubmit = () => {
      onUpdate(formData);
      setIsOpen(false);
    };
    
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="border-gray-700 text-white">
            {t('editProfile')}
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gray-900 border-gray-800 text-white">
          <DialogHeader>
            <DialogTitle>{t('editProfile')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>{t('displayName')}</Label>
              <Input
                className="bg-gray-800 border-gray-700 text-white"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              />
            </div>
            
            <div>
              <Label>{t('bio')}</Label>
              <Textarea
                className="bg-gray-800 border-gray-700 text-white"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            </div>
            
            {user?.isCreator && (
              <div>
                <Label>{t('subscriptionPrice')} (€)</Label>
                <Input
                  type="number"
                  className="bg-gray-800 border-gray-700 text-white"
                  value={formData.subscriptionPrice}
                  onChange={(e) => setFormData({ ...formData, subscriptionPrice: parseFloat(e.target.value) || 0 })}
                />
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>{t('cancel')}</Button>
            <Button className="bg-pink-500 hover:bg-pink-600" onClick={handleSubmit}>{t('save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };
  
  const EditPriceDialog = ({ user, onUpdate, t }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [price, setPrice] = useState(user?.subscriptionPrice || 9.99);
    
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="border-gray-700 text-white">
            {t('edit')}
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gray-900 border-gray-800 text-white">
          <DialogHeader>
            <DialogTitle>{t('subscriptionPrice')}</DialogTitle>
          </DialogHeader>
          
          <div>
            <Label>{t('monthlySubscription')} (€)</Label>
            <Input
              type="number"
              className="bg-gray-800 border-gray-700 text-white"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
            />
          </div>
          
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>{t('cancel')}</Button>
            <Button 
              className="bg-pink-500 hover:bg-pink-600" 
              onClick={() => { onUpdate({ subscriptionPrice: price }); setIsOpen(false); }}
            >
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };
  
  const TipDialog = ({ creator, onTip, t }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [amount, setAmount] = useState(5);
    const [message, setMessage] = useState('');
    
    const presetAmounts = [5, 10, 20, 50, 100];
    
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="border-pink-500 text-pink-500 hover:bg-pink-500/10">
            <Gift className="w-4 h-4 mr-2" />
            {t('sendTip')}
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gray-900 border-gray-800 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-pink-500" />
              {t('sendTip')} to {creator?.displayName}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Show your support with a tip
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>{t('tipAmount')}</Label>
              <div className="flex gap-2 mt-2">
                {presetAmounts.map(preset => (
                  <Button
                    key={preset}
                    variant={amount === preset ? 'default' : 'outline'}
                    className={amount === preset ? 'bg-pink-500' : 'border-gray-700'}
                    onClick={() => setAmount(preset)}
                  >
                    €{preset}
                  </Button>
                ))}
              </div>
            </div>
            
            <div>
              <Label>{t('customAmount')}</Label>
              <Input
                type="number"
                className="bg-gray-800 border-gray-700 text-white"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              />
            </div>
            
            <div>
              <Label>Message (optional)</Label>
              <Textarea
                className="bg-gray-800 border-gray-700 text-white"
                placeholder="Add a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>{t('cancel')}</Button>
            <Button 
              className="bg-gradient-to-r from-pink-500 to-purple-600" 
              onClick={() => { onTip(creator.id, amount, message); setIsOpen(false); }}
            >
              {t('send')} €{amount}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };
  
  const ChatWindow = ({ conversation, user, t }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    
    useEffect(() => {
      fetchMessages();
    }, [conversation]);
    
    const fetchMessages = async () => {
      const res = await fetch(`/api/messages/${conversation.id}`);
      const data = await res.json();
      setMessages(data.messages || []);
    };
    
    const sendMessage = async () => {
      if (!newMessage.trim()) return;
      
      const otherUser = conversation.participants.find(p => p !== user.id);
      
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          receiverId: otherUser,
          content: newMessage,
        }),
      });
      
      setNewMessage('');
      fetchMessages();
    };
    
    const otherParticipant = conversation.participantDetails?.find(p => p.id !== user.id);
    
    return (
      <>
        <CardHeader className="border-b border-gray-800">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={otherParticipant?.avatarUrl} />
              <AvatarFallback>{otherParticipant?.displayName?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-white text-lg">{otherParticipant?.displayName}</CardTitle>
              <p className="text-gray-400 text-sm">@{otherParticipant?.username}</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <ScrollArea className="h-[40vh] p-4">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex mb-4 ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                    msg.senderId === user.id 
                      ? 'bg-pink-500 text-white' 
                      : 'bg-gray-800 text-white'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
          </ScrollArea>
        </CardContent>
        
        <CardFooter className="border-t border-gray-800 p-4">
          <div className="flex gap-2 w-full">
            <Input
              className="bg-gray-800 border-gray-700 text-white"
              placeholder={t('typeMessage')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            />
            <Button className="bg-pink-500 hover:bg-pink-600" onClick={sendMessage}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardFooter>
      </>
    );
  };
  
  // Router
  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage />;
      case 'auth':
        return <AuthPage />;
      case 'home':
        return <HomePage />;
      case 'explore':
        return <ExplorePage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'messages':
        return <MessagesPage />;
      case 'profile':
        return <ProfilePage />;
      case 'creator-profile':
        return <CreatorProfilePage />;
      case 'notifications':
        return (
          <MainLayout>
            <div className="max-w-2xl mx-auto p-4 pb-20">
              <h1 className="text-2xl font-bold text-white mb-6">{t('notifications')}</h1>
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="py-12 text-center">
                  <Bell className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No notifications yet</p>
                </CardContent>
              </Card>
            </div>
          </MainLayout>
        );
      case 'settings':
        return (
          <MainLayout>
            <div className="max-w-2xl mx-auto p-4 pb-20">
              <h1 className="text-2xl font-bold text-white mb-6">{t('settings')}</h1>
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="py-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-white">{t('language')}</Label>
                      <p className="text-gray-400 text-sm">Choose your preferred language</p>
                    </div>
                    <LanguageSelector />
                  </div>
                  <Separator className="bg-gray-800" />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-white">Dark Mode</Label>
                      <p className="text-gray-400 text-sm">Enable dark mode</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </div>
          </MainLayout>
        );
      default:
        return <LandingPage />;
    }
  };
  
  return renderPage();
}
