import React from 'react';
import { Link } from 'react-router-dom';
import LiquidEther from '../components/LiquidEther.jsx';
import ScrambledText from '../components/ScrambledText.jsx';
import RotatingText from '../components/RotatingText.jsx';
import CardSwap, { Card } from '../components/CardSwap.jsx';
import CurvedLoop from '../components/CurvedLoop.jsx';

function HomePage() {
  const contentStyles = {
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
    color: 'white',
    padding: '20px',
    textShadow: '0 2px 5px rgba(0, 0, 0, 0.4)',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center'
  };

  const topSectionStyles = {
    width: '100%',
    paddingTop: '40px',
    textAlign: 'center'
  };

  const middleSectionStyles = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    marginTop: '100px',
    position: 'relative',
    width: '100%'
  };

  const buttonStyles = {
    display: 'inline-block',
    padding: '12px 28px',
    marginTop: '30px',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: 'white',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    border: '2px solid white',
    borderRadius: '10px',
    textDecoration: 'none',
    transition: 'background-color 0.3s ease, color 0.3s ease',
    backdropFilter: 'blur(5px)',
    left: '0%',
    position: 'relative',
  };

  const headingStyles = { 
    fontSize: '3.5rem', 
    fontWeight: '700', 
    margin: '0 0 1rem 0',
    color: 'white',
  };

  const rotatingTextStyles = { 
    fontSize: '1.25rem', 
    margin: 0, 
    maxWidth: '500px',
    height: '1.5em',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  };

  return (
    <div style={{
      position: 'relative',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#000'
    }}>
      {/* Background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0
      }}>
        <LiquidEther
          colors={['#5227FF', '#FF9FFC', '#B19EEF']}
          mouseForce={20}
          cursorSize={100}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={3000}
          autoRampDuration={0.6}
        />
      </div>

      {/* Hero content */}
      <div style={contentStyles}>
        <div style={topSectionStyles}>
          <ScrambledText
            style={headingStyles}
            radius={100}
            duration={1.2}
            speed={0.5}
            scrambleChars="$$}"
          >
            Welcome to CineFind
          </ScrambledText>
        </div>

        <div style={middleSectionStyles}>
          <RotatingText
            style={rotatingTextStyles}
            texts={[
              'Get personalized recommendations.',
              'Find movies you will truly love.',
              'Discover your next great read.',
            ]}
            staggerFrom={"last"}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-120%" }}
            staggerDuration={0.025}
            splitLevelClassName="overflow-hidden"
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            rotationInterval={2500}
          />

          <Link to="/browse" style={buttonStyles}>
            Get Started
          </Link>
        </div>
      </div>

      {/* Left-side CurvedLoop (horizontal) */}
      <div
         style={{
    position: 'fixed',
    left: '-20%',                   // flush to the left border
    top: '70%',
    transform: 'translateY(-50%) rotate(-90deg)', // rotate to vertical
    transformOrigin: 'left top',                  // pivot from edge
    zIndex: 2,
    pointerEvents: 'none',
    width: '100vh',            // enough runway for marquee after rotation
    height: '80px',            // visual thickness of the text band
    overflow: 'visible',
  }}
>
  {/* Inner makes it interactive again */}
  <div style={{ pointerEvents: 'auto', display: 'inline-block' }}>
    <CurvedLoop
      marqueeText="Be ✦ Creative ✦ With ✦ CineFind ✦ Recommendations ✦"
      speed={6}
      curveAmount={300}
      direction="left"    // after rotation, 'right' scrolls upward
      interactive={true}
      className="custom-text-style"
    />
        </div>
      </div>

      {/* Bottom-right CardSwap */}
      <div
        style={{
          position: 'fixed',
          right: '24px',
          bottom: '24px',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '360px',
            height: '100px',
            pointerEvents: 'auto',
            borderRadius: '14px',
            backdropFilter: 'blur(6px)',
          }}
        >
          <CardSwap
            cardDistance={60}
            verticalDistance={70}
            delay={5000}
            pauseOnHover={false}
          >
            {/* Card 1 — Smart Picks */}
            <Card>
              <div style={{ padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span role="img" aria-label="sparkles">✨</span>
                  <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Smart Picks for You</h3>
                </div>
                <p style={{ margin: 0, color: '#f0ecf1ff' }}>
                  Personalized movies based on your ratings, watchlist, and similar viewer taste. Updates as you interact.
                </p>
                <ul style={{ margin: '10px 0 0 16px', padding: 0 }}>
                  <li>Blend of genre, cast, and mood signals</li>
                  <li>Explains “Why this recommendation” on hover</li>
                </ul>
              </div>
            </Card>

            {/* Card 2 — Why trust us */}
            <Card>
              <div style={{ padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span role="img" aria-label="chart">📈</span>
                  <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Why These Picks Work</h3>
                </div>
                <p style={{ margin: 0, color: '#fffcfcff' }}>
                  Trained on thousands of users and 100k+ titles. Signals include storyline, tone, pacing, and community lists.
                </p>
                <ul style={{ margin: '10px 0 0 16px', padding: 0 }}>
                  <li>Diversity boost to avoid echo chambers</li>
                  <li>Cold-start handled with trending + profile cues</li>
                </ul>
              </div>
            </Card>

            {/* Card 3 — CTA */}
            <Card>
              <div style={{ padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span role="img" aria-label="clapper">🎬</span>
                  <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Build Your Taste Profile</h3>
                </div>
                <p style={{ margin: 0, color: '#f7eaeaff' }}>
                  Rate 10 movies to unlock precision recommendations in under a minute.
                </p>

                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <Link
                    to="/onboarding"
                    style={{
                      padding: '10px 14px',
                      background: '#6D5DFC',
                      color: 'white',
                      borderRadius: 10,
                      textDecoration: 'none',
                      fontWeight: 600
                    }}
                  >
                    Start Rating
                  </Link>
                  <Link
                    to="/browse"
                    style={{
                      padding: '10px 14px',
                      background: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      border: '1px solid rgba(255,255,255,0.5)',
                      borderRadius: 10,
                      textDecoration: 'none',
                      fontWeight: 600
                    }}
                  >
                    Explore Now
                  </Link>
                </div>

                <div style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>
                  Tip: Hover a title to see “Because you liked…” explanations.
                </div>
              </div>
            </Card>
          </CardSwap>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
