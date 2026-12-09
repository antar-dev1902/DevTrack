const reviews = [
  {
    name: 'Aarav Sharma',
    initials: 'AS',
    role: 'Frontend learner',
    quote: 'I used to jump between tutorials. Having a clear roadmap makes it easier to choose what to learn next.',
  },
  {
    name: 'Meera Patel',
    initials: 'MP',
    role: 'React beginner',
    quote: 'Breaking projects into small tasks makes them feel manageable. Checking off a task gives me a reason to keep going.',
  },
  {
    name: 'Kabir Singh',
    initials: 'KS',
    role: 'Student developer',
    quote: 'My skills, projects, and learning goal are all in one place. I can pick up where I left off without losing track.',
  },
];

export default function Reviews() {
  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <div className="container">
        <div className="reviews-panel">
          <header className="section-heading">
            <h2 id="reviews-title">A clearer path to your next skill.</h2>
            <p>Sample testimonials for the DevTrack project demo.</p>
          </header>

          <div className="reviews-list">
            {reviews.map((review) => (
              <figure key={review.name} className="review">
                <div className="review-rating" role="img" aria-label="5 out of 5 stars">
                  <span aria-hidden="true">★★★★★</span>
                </div>
                <blockquote className="review-quote">“{review.quote}”</blockquote>
                <figcaption className="review-author">
                  <span className="review-avatar" aria-hidden="true">{review.initials}</span>
                  <div>
                    <strong>{review.name}</strong>
                    <span className="review-role">{review.role}</span>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
