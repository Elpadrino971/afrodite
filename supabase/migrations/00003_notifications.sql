-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('new_subscriber', 'new_tip', 'new_comment', 'new_like', 'new_message', 'payout_complete', 'content_report')) NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- RLS Policy
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_link TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO notifications (user_id, type, title, message, link)
  VALUES (p_user_id, p_type, p_title, p_message, p_link)
  RETURNING id INTO notification_id;

  RETURN notification_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to notify creator on new subscriber
CREATE OR REPLACE FUNCTION notify_new_subscriber()
RETURNS TRIGGER AS $$
DECLARE
  creator_user_id UUID;
BEGIN
  -- Get creator's user_id
  SELECT user_id INTO creator_user_id
  FROM creator_profiles
  WHERE id = NEW.creator_id;

  -- Create notification
  PERFORM create_notification(
    creator_user_id,
    'new_subscriber',
    'New Subscriber!',
    'You have a new subscriber',
    '/creator/subscribers'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_new_subscriber
  AFTER INSERT ON subscriptions
  FOR EACH ROW
  WHEN (NEW.status = 'active')
  EXECUTE FUNCTION notify_new_subscriber();

-- Trigger to notify creator on new tip
CREATE OR REPLACE FUNCTION notify_new_tip()
RETURNS TRIGGER AS $$
DECLARE
  creator_user_id UUID;
  tip_amount TEXT;
BEGIN
  -- Get creator's user_id
  SELECT user_id INTO creator_user_id
  FROM creator_profiles
  WHERE id = NEW.creator_id;

  tip_amount := NEW.amount::TEXT;

  -- Create notification
  PERFORM create_notification(
    creator_user_id,
    'new_tip',
    'New Tip Received!',
    'You received a €' || tip_amount || ' tip',
    '/creator/dashboard'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_new_tip
  AFTER INSERT ON tips
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_tip();

-- Trigger to notify post owner on new comment
CREATE OR REPLACE FUNCTION notify_new_comment()
RETURNS TRIGGER AS $$
DECLARE
  post_creator_id UUID;
  creator_user_id UUID;
BEGIN
  -- Get post creator
  SELECT creator_id INTO post_creator_id
  FROM posts
  WHERE id = NEW.post_id;

  -- Get creator's user_id
  SELECT user_id INTO creator_user_id
  FROM creator_profiles
  WHERE id = post_creator_id;

  -- Only notify if commenter is not the creator themselves
  IF creator_user_id != NEW.user_id THEN
    PERFORM create_notification(
      creator_user_id,
      'new_comment',
      'New Comment',
      'Someone commented on your post',
      '/feed'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_new_comment_notify
  AFTER INSERT ON comments
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_comment();
