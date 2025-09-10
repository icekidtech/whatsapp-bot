import React, { useState } from 'react';
import {
  Box,
  VStack,
  Text,
  Card,
  Button,
  Input,
  InputGroup,
  InputLeftElement,
  Icon,
  useToast,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { FaUser, FaLock, FaSignInAlt } from 'react-icons/fa';

const Auth: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Placeholder for authentication
      // In a real implementation, this would call your backend auth endpoint
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

      if (username === 'admin' && password === 'admin') {
        toast({
          title: 'Success',
          description: 'Logged in successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });

        // Store auth token (placeholder)
        localStorage.setItem('authToken', 'fake-token');

        // Redirect to dashboard
        window.location.href = '/';
      } else {
        toast({
          title: 'Error',
          description: 'Invalid credentials',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Login failed',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box w="full" maxW="400px" mx="auto">
      <VStack spacing={6}>
        {/* Header */}
        <Box textAlign="center">
          <Text fontSize="3xl" fontWeight="bold" mb={2}>
            Bot Control Panel
          </Text>
          <Text color="gray.400" fontSize="lg">
            Sign in to manage your WhatsApp bot
          </Text>
        </Box>

        {/* Login Form */}
        <Card p={8} w="full">
          <form onSubmit={handleLogin}>
            <VStack spacing={6}>
              <Alert status="info" borderRadius="md">
                <AlertIcon />
                <Box>
                  <Text fontSize="sm">
                    <strong>Demo Credentials:</strong><br />
                    Username: admin<br />
                    Password: admin
                  </Text>
                </Box>
              </Alert>

              <InputGroup>
                <InputLeftElement>
                  <Icon as={FaUser} color="gray.400" />
                </InputLeftElement>
                <Input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </InputGroup>

              <InputGroup>
                <InputLeftElement>
                  <Icon as={FaLock} color="gray.400" />
                </InputLeftElement>
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </InputGroup>

              <Button
                type="submit"
                variant="neon"
                w="full"
                size="lg"
                leftIcon={<Icon as={FaSignInAlt} />}
                isLoading={isLoading}
                loadingText="Signing in..."
              >
                Sign In
              </Button>
            </VStack>
          </form>
        </Card>

        {/* Footer */}
        <Text fontSize="sm" color="gray.500" textAlign="center">
          WhatsApp Bot Control Panel v1.0<br />
          Secure access required
        </Text>
      </VStack>
    </Box>
  );
};

export default Auth;
