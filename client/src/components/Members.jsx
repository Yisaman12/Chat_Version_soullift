
import { useState } from 'react';
import members from '../members.js';

const SOCIAL_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  facebook: 'Facebook',
  telegram: 'Telegram',
  twitter: 'X / Twitter',
};

export default function Members() {
  const [activeMember, setActiveMember] = useState(null);

  // Duplicate the lineup to create a continuous horizontal loop.
  const lineup = [...members, ...members];

  const openMember = (member) => {
    setActiveMember(member);
  };

  const closeMember = () => {
    setActiveMember(null);
  };

  return (
    <section id="members" className="members-showcase">
      <div className="members-background-title" aria-hidden="true">
        MEET THE BAND
      </div>

      <div className="members-heading">
        <span className="members-eyebrow">THE PEOPLE BEHIND THE SOUND</span>
        <h2>
          Meet the <em>Band</em>
        </h2>
        <p>Five musicians. One sound. A shared passion for the stage.</p>
      </div>

      <div
        className={`members-interaction-area ${
          activeMember ? 'profile-is-open' : ''
        }`}
        onMouseLeave={closeMember}
      >
        <div className="members-marquee">
          <div className="members-track">
            {lineup.map((member, index) => {
              const originalIndex = index % members.length;

              return (
                <div
                  className={`members-card members-card-${originalIndex % 3}`}
                  key={`${member.name}-${index}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${member.name}'s profile`}
                  onMouseEnter={() => openMember(member)}
                  onFocus={() => openMember(member)}
                  onClick={() => openMember(member)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openMember(member);
                    }
                  }}
                >
                  <div className="members-photo-frame">
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        loading={index < members.length ? 'eager' : 'lazy'}
                      />
                    ) : (
                      <div className="members-photo-placeholder">
                        {member.name.charAt(0)}
                      </div>
                    )}

                    <span className="members-card-number">
                      {String(originalIndex + 1).padStart(2, '0')}
                    </span>

                    <span className="members-view-profile">
                      VIEW PROFILE <span>↗</span>
                    </span>
                  </div>

                  <div className="members-card-caption">
                    <h3>{member.name}</h3>
                    <span>{member.role}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {activeMember && (
          <div
            className="member-profile-overlay"
            onMouseEnter={() => openMember(activeMember)}
          >
            <div
              className="member-profile-window"
              key={activeMember.name}
            >
              <button
                className="member-profile-close"
                type="button"
                aria-label="Close profile"
                onClick={closeMember}
              >
                ×
              </button>

              <div className="member-profile-image">
                {activeMember.photo ? (
                  <img src={activeMember.photo} alt={activeMember.name} />
                ) : (
                  <div className="members-photo-placeholder">
                    {activeMember.name.charAt(0)}
                  </div>
                )}

                <span className="member-profile-image-label">
                  SOUL LIFT · THE BAND
                </span>
              </div>

              <div className="member-profile-content">
                <span className="member-profile-eyebrow">
                  MEET THE MUSICIAN
                </span>

                <h2>{activeMember.name}</h2>

                <span className="member-profile-role">
                  {activeMember.role}
                </span>

                {activeMember.bio && (
                  <div className="member-profile-section">
                    <h4>ABOUT</h4>
                    <p>{activeMember.bio}</p>
                  </div>
                )}

                {activeMember.works && (
                  <div className="member-profile-section">
                    <h4>EXPERIENCE & HIGHLIGHTS</h4>
                    <p>{activeMember.works}</p>
                  </div>
                )}

                <div className="member-profile-socials">
                  <h4>CONNECT</h4>

                  <div className="member-social-links">
                    {Object.entries(activeMember.socials || {})
                      .filter(([, url]) => url)
                      .map(([key, url]) => (
                        <a
                          key={key}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {SOCIAL_LABELS[key] || key}
                          <span>↗</span>
                        </a>
                      ))}
                  </div>
                </div>

                <div className="member-profile-footer">
                  <span>SOUL LIFT</span>
                  <span>MADE FOR THE MOMENT</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="members-bottomline">
        <span>SOUL LIFT · LIVE MUSIC EXPERIENCE</span>
        <span>HOVER OR SELECT A MEMBER TO KNOW MORE</span>
      </div>
    </section>
  );
}
