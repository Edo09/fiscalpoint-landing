import { Link } from 'react-router-dom'
import type { Post } from '../content/posts'
import { formatDate } from './format'
import NoBreak from './NoBreak'

interface Props {
  post: Post
  headingTag?: 'h2' | 'h3'
}

export default function PostCard({ post, headingTag = 'h2' }: Props) {
  const H = headingTag
  return (
    <article className="post-card">
      <div className="post-card-body">
        <Link className="stamp post-card-cat" to={`/blog/categoria/${post.categorySlug}`}>
          {post.category}
        </Link>
        <H className="post-card-title">
          <Link to={`/blog/${post.slug}`}><NoBreak text={post.title} /></Link>
        </H>
        <p className="post-card-desc">{post.description}</p>
        <div className="post-card-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime} de lectura</span>
        </div>
      </div>
    </article>
  )
}
