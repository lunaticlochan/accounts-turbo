import { Box, Fade, Slide } from '@mui/material';
import type { TabPanelProps } from '../types';

export function TabPanel({ children, value, index }: TabPanelProps) {
  const isActive = value === index;
  
  return (
    <div
      role="tabpanel"
      hidden={!isActive}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      style={{
        position: isActive ? 'relative' : 'absolute',
        width: '100%',
        top: isActive ? 'auto' : '-9999px'
      }}
    >
      <Fade
        in={isActive}
        timeout={{ enter: 400, exit: 200 }}
        easing={{ enter: 'cubic-bezier(0.4, 0, 0.2, 1)', exit: 'cubic-bezier(0.4, 0, 0.6, 1)' }}
      >
        <div>
          <Slide
            direction="up"
            in={isActive}
            timeout={{ enter: 300, exit: 150 }}
            easing={{ enter: 'cubic-bezier(0.4, 0, 0.2, 1)', exit: 'cubic-bezier(0.4, 0, 0.6, 1)' }}
          >
            <Box sx={{ py: 3 }}>
              {children}
            </Box>
          </Slide>
        </div>
      </Fade>
    </div>
  );
}
