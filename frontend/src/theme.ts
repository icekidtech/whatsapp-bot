import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  config: {
    initialColorMode: 'dark',
    useSystemColorMode: false,
  },
  styles: {
    global: {
      body: {
        bg: 'gray.900',
        color: 'white',
      },
    },
  },
  colors: {
    gray: {
      900: '#0a0a0a',
      800: '#1a1a1a',
      700: '#2a2a2a',
      600: '#3a3a3a',
      500: '#4a4a4a',
      400: '#6a6a6a',
      300: '#8a8a8a',
      200: '#aaaaaa',
      100: '#cccccc',
    },
    neon: {
      cyan: '#00ffff',
      blue: '#0080ff',
      purple: '#8000ff',
      pink: '#ff0080',
      green: '#00ff80',
    },
  },
  components: {
    Button: {
      baseStyle: {
        borderRadius: 'lg',
        fontWeight: 'bold',
        _hover: {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 20px rgba(0, 255, 255, 0.3)',
        },
        transition: 'all 0.2s',
      },
      variants: {
        neon: {
          bg: 'transparent',
          border: '2px solid',
          borderColor: 'neon.cyan',
          color: 'neon.cyan',
          _hover: {
            bg: 'neon.cyan',
            color: 'black',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.5)',
          },
        },
        glass: {
          bg: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          _hover: {
            bg: 'rgba(255, 255, 255, 0.2)',
          },
        },
      },
    },
    Card: {
      baseStyle: {
        bg: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 'xl',
        p: 6,
      },
    },
    Switch: {
      baseStyle: {
        track: {
          bg: 'gray.600',
          _checked: {
            bg: 'neon.cyan',
          },
        },
        thumb: {
          bg: 'white',
          _checked: {
            bg: 'gray.900',
          },
        },
      },
    },
  },
});

export default theme;
