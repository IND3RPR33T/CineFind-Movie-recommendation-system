// src/pages/BrowsePage.jsx
import React from 'react';

import Recommendations from '../components/Recommendations';
import PopularItems from '../components/PopularItems';
import ItemList from '../components/ItemList';

import GradualBlur from '../components/GradualBlur';

function BrowsePage() {
  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Persistent top blur overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,            // above page content
          pointerEvents: 'none', // don't block clicks
        }}
      >
        <GradualBlur
          target="self"          // render into this wrapper
          position="top"
          height="6rem"
          strength={2}
          divCount={5}
          curve="bezier"
          exponential={true}
          opacity={1}
        />
      </div>

      {/* Page content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Recommendations />

        <PopularItems />

        <hr />

        <ItemList />
      </div>
    </div>
  );
}

export default BrowsePage;
