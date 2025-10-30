-- Function to increment creator stats
CREATE OR REPLACE FUNCTION increment_creator_stats(
  creator_id UUID,
  subscribers INTEGER DEFAULT 0,
  earnings DECIMAL DEFAULT 0
)
RETURNS VOID AS $$
BEGIN
  UPDATE creator_profiles
  SET
    total_subscribers = GREATEST(0, total_subscribers + subscribers),
    total_earnings = GREATEST(0, total_earnings + earnings)
  WHERE id = creator_id;
END;
$$ LANGUAGE plpgsql;

-- Function to increment post stats
CREATE OR REPLACE FUNCTION increment_post_stats(
  post_id UUID,
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0
)
RETURNS VOID AS $$
BEGIN
  UPDATE posts
  SET
    likes_count = GREATEST(0, likes_count + likes),
    comments_count = GREATEST(0, comments_count + comments)
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically increment like count
CREATE OR REPLACE FUNCTION handle_new_like()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM increment_post_stats(NEW.post_id, 1, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_like_created
  AFTER INSERT ON likes
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_like();

-- Trigger to automatically decrement like count
CREATE OR REPLACE FUNCTION handle_delete_like()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM increment_post_stats(OLD.post_id, -1, 0);
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_like_deleted
  AFTER DELETE ON likes
  FOR EACH ROW
  EXECUTE FUNCTION handle_delete_like();

-- Trigger to automatically increment comment count
CREATE OR REPLACE FUNCTION handle_new_comment()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM increment_post_stats(NEW.post_id, 0, 1);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_comment_created
  AFTER INSERT ON comments
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_comment();

-- Trigger to automatically decrement comment count
CREATE OR REPLACE FUNCTION handle_delete_comment()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM increment_post_stats(OLD.post_id, 0, -1);
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_comment_deleted
  AFTER DELETE ON comments
  FOR EACH ROW
  EXECUTE FUNCTION handle_delete_comment();
