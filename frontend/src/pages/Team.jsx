import ikramSaleemImg from '../assets/team/Ikram Saleem.png'
import hafeezullahImg from '../assets/team/Hafeezullah.png'
import eisaKhanImg from '../assets/team/Eisa Khan.png'

const members = [
  {
    photo: ikramSaleemImg,
    name: 'Ikram Saleem',
    role: 'Civil Engineer',
    color: 'from-blue-600 to-blue-400',
    bio: `Contributed to civil-site condition mapping for bridge corrosion monitoring.
Helped define practical environmental ranges (humidity, temperature, pollution, and
distance from sea) and aligned inspection requirements with the project's rust detection
and corrosion-rate prediction workflows for real-world bridge maintenance use.`,
  },
  {
    photo: hafeezullahImg,
    name: 'Hafeezullah',
    role: 'Civil Engineer',
    color: 'from-purple-600 to-purple-400',
    bio: `Supported corrosion-risk analysis from a structural engineering perspective
and assisted in validating predictor inputs against expected bridge exposure conditions.
Contributed to interpreting model outputs into actionable maintenance guidance and
inspection priorities for steel bridge components.`,
  },
  {
    photo: eisaKhanImg,
    name: 'Eisa Khan',
    role: 'Civil Engineer',
    color: 'from-teal-600 to-teal-400',
    bio: `Led structural context documentation for the bridge monitoring framework and
ensured consistency between technical assumptions, corrosion severity interpretation,
and reporting format. Coordinated project documentation and civil-engineering alignment
for the dashboard and decision-support outputs.`,
  },
]

export default function Team() {
  return (
    <main className="bg-brand-bg min-h-[calc(100vh-64px)]">
      <div className="max-w-5xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-brand-blueSoft text-brand-blue text-xs font-semibold px-4 py-1.5 rounded-full border border-brand-blueMid mb-4">
            Meet the Researchers
          </span>
          <h1 className="text-4xl font-extrabold text-brand-navy mb-3">
            Project Team
          </h1>
          <p className="text-brand-muted text-lg">
            GIKI Civil Engineering Department ·{' '}
            <span className="text-brand-navy font-medium">Final Year Project 2025–26</span>
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {members.map(({ photo, name, role, bio }) => (
            <div key={name} className="card-hover flex flex-col items-center text-center">
              {/* Avatar */}
              <img
                src={photo}
                alt={`${name} profile`}
                className="w-20 h-20 rounded-2xl object-cover shadow mb-5 border border-brand-border"
              />
              <h3 className="text-brand-navy font-bold text-lg">{name}</h3>
              <span className="inline-block mt-1 mb-4 text-xs bg-brand-blueSoft text-brand-blue px-3 py-1 rounded-full border border-brand-blueMid font-medium">
                {role}
              </span>
              <p className="text-brand-muted text-sm leading-relaxed text-left">{bio}</p>
              <div className="mt-6 pt-4 border-t border-brand-border w-full">
                <p className="text-xs text-brand-muted">
                  🎓 Ghulam Ishaq Khan Institute of Engineering Sciences &amp; Technology
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Supervisor note */}
        <div className="mt-16 card text-center">
          <p className="text-brand-muted text-sm">
            This project was developed under the supervision of the{' '}
            <span className="text-brand-navy font-medium">Department of Civil Engineering, GIKI</span>.
            The research focuses on the application of AI and computer vision techniques
            to structural health monitoring of bridge infrastructure.
          </p>
        </div>
      </div>
    </main>
  )
}
