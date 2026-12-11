import { Clock, CreditCard, MapPin, Users } from 'lucide-react'
import { duration } from '../lib/time'

export function onTheWayText(count) {
  return count === 0 ? 'Be the first on the way' : `${count} on the way`
}

// One post in the Find Food list (and the map preview).
export function PostCard({ post, now, onOpen, className = '' }) {
  return (
    <button className={`post-card ${className}`} onClick={onOpen} aria-label={`${post.food}, ${post.building}. Open details`}>
      <img className="thumb" src={post.photo} alt="" />
      <div>
        <div className="card-title">{post.food}</div>
        <div className="meta">
          <div className="meta-row">
            <MapPin size={14} aria-hidden />
            <span>
              {post.building}, {post.room}
            </span>
          </div>
          <div className="meta-row">
            <Clock size={14} aria-hidden />
            <span>Expires in {duration(post.expiresAt - now)}</span>
          </div>
          {post.needsSwipe && (
            <div className="meta-row strong">
              <CreditCard size={14} aria-hidden />
              <span>Swipe access: {post.whoCanGetIn}</span>
            </div>
          )}
          <div className="meta-row">
            <Users size={14} aria-hidden />
            <span>{onTheWayText(post.onTheWay.length)}</span>
          </div>
        </div>
      </div>
    </button>
  )
}
