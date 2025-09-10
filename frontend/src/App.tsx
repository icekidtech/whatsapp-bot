import React from 'react';
import { ChakraProvider, Box, VStack, Heading, Text } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import ToggleSwitch from './components/ToggleSwitch';
import LogViewer from './components/LogViewer';
import Auth from './components/Auth';
import theme from './theme';

function App() {
  return (
    <ChakraProvider theme={theme}>
      <Router>
        <Box minH="100vh" bg="gray.900" color="white">
          <VStack spacing={8} p={8}>
            <Box textAlign="center">
              <Heading
                size="2xl"
                bgGradient="linear(to-r, cyan.400, blue.500, purple.600)"
                bgClip="text"
                mb={4}
              >
                WhatsApp Bot Control Panel
              </Heading>
              <Text fontSize="lg" color="gray.300">
                Manage your WhatsApp bot features with style
              </Text>
            </Box>

            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/features" element={<ToggleSwitch />} />
              <Route path="/logs" element={<LogViewer />} />
              <Route path="/auth" element={<Auth />} />
            </Routes>
          </VStack>
        </Box>
      </Router>
    </ChakraProvider>
  );
}

export default App;
