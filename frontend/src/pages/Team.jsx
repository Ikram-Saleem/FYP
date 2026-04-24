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
      {/* Container with responsive max-width and padding */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">

        {/* Header Section */}
        <div className="text-center mb-10 sm:mb-14 lg:mb-16">
          <span className="inline-block bg-brand-blueSoft text-brand-blue text-xs sm:text-xs font-semibold px-3 sm:px-4 py-1.5 rounded-full border border-brand-blueMid mb-3 sm:mb-4">
            Meet the Researchers
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-navy mb-2 sm:mb-3 leading-tight">
            Project Team
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-brand-muted">
            GIKI Civil Engineering Department ·{' '}
            <span className="text-brand-navy font-medium">Final Year Project 2025–26</span>
          </p>
        </div>

        {/* Team Cards Grid - Responsive: 1 col on mobile, 2 on tablet, 3 on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-10 sm:mb-14 lg:mb-16">
          {members.map(({ photo, name, role, bio }) => (
            <div 
              key={name} 
              className="card-hover flex flex-col items-center text-center w-full"
            >
              {/* Avatar - responsive sizing */}
              <img
                src={photo}
                alt={`${name} profile`}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shadow mb-3 sm:mb-5 border border-brand-border flex-shrink-0"
              />
              
              {/* Name - responsive text size */}
              <h3 className="text-lg sm:text-xl text-brand-navy font-bold">
                {name}
              </h3>
              
              {/* Role Badge */}
              <span className="inline-block mt-1 sm:mt-2 mb-3 sm:mb-4 text-xs bg-brand-blueSoft text-brand-blue px-2.5 sm:px-3 py-1 rounded-full border border-brand-blueMid font-medium">
                {role}
              </span>
              
              {/* Bio - responsive text size */}
              <p className="text-sm sm:text-sm text-brand-muted leading-relaxed text-left flex-grow">
                {bio}
              </p>
              
              {/* Footer with institution - responsive divider */}
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-brand-border w-full">
                <p className="text-xs text-brand-muted">
                  🎓 Ghulam Ishaq Khan Institute of Engineering Sciences &amp; Technology
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Supervisor Note Card - responsive padding */}
        <div className="card text-center w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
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
