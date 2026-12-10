function CommentList({ comments = [] }) {
  if (!comments.length) return <p className="muted-copy">No comments yet. Your officer can join the conversation later.</p>
  return <div className="comment-list">{comments.map((comment) => <article className="comment" key={comment.id}><div className="comment-meta"><strong>{comment.authorName}</strong><span>{comment.authorRole}</span><time>{new Date(comment.createdAt).toLocaleString()}</time></div><p>{comment.commentText}</p></article>)}</div>
}

export default CommentList
