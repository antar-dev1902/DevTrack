import Icon from './icons/ImageIcon.jsx';

const steps = [
  {
    number: '01',
    icon: 'compass',
    title: 'Choose a Path',
    description: 'Pick the developer track that fits where you want to go — frontend, backend, full stack, and more.',
  },
  {
    number: '02',
    icon: 'book',
    title: 'Learn Skills',
    description: 'Work through the roadmap for your path and mark each skill complete as you learn it.',
  },
  {
    number: '03',
    icon: 'code',
    title: 'Build Projects',
    description: 'Apply what you learned to real, task-based projects instead of leaving it theoretical.',
  },
  {
    number: '04',
    icon: 'users',
    title: 'Discover Opportunities',
    description: 'Browse live hackathons and challenges that match the skills you have been building.',
  },
  {
    number: '05',
    icon: 'target',
    title: 'Track Growth',
    description: 'Watch your XP, completed skills, and finished projects add up on your profile.',
  },
];

export default function ProcessSteps() {
  return (
    <section className="process-section" aria-labelledby="process-title">
      <div className="container">
        <div className="process-panel">
          <header className="section-heading">
            <h2 id="process-title">How DevTrack works</h2>
            <p>
              Five steps from picking a path to watching your progress compound.
            </p>
          </header>

          <ol className="process-steps">
            {steps.map((step) => (
              <li key={step.number} className="process-step">
                <div className="process-step-marker" aria-hidden="true">
                  <span className="process-step-number">{step.number}</span>
                  <span className="process-step-icon">
                    <Icon name={step.icon} size={24} />
                  </span>
                </div>
                <h3 className="process-step-title">{step.title}</h3>
                <p className="process-step-description">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
