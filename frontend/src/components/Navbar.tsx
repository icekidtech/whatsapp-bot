import React from 'react';
import {
  Box,
  Flex,
  HStack,
  Link,
  IconButton,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useColorModeValue,
  useBreakpointValue,
  Container,
  Text,
  Badge
} from '@chakra-ui/react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { HamburgerIcon, CloseIcon } from '@chakra-ui/icons';
import { 
  FiHome, 
  FiActivity, 
  FiSettings, 
  FiFileText, 
  FiBarChart,
  FiMessageSquare 
} from 'react-icons/fi';

const NavLink = ({ children, to, icon }: { children: React.ReactNode; to: string; icon?: React.ReactElement }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link
      as={RouterLink}
      to={to}
      px={3}
      py={2}
      rounded="md"
      display="flex"
      alignItems="center"
      gap={2}
      bg={isActive ? 'blue.500' : 'transparent'}
      color={isActive ? 'white' : 'gray.600'}
      _hover={{
        textDecoration: 'none',
        bg: isActive ? 'blue.600' : 'gray.100',
      }}
      transition="all 0.2s"
    >
      {icon}
      {children}
    </Link>
  );
};

export default function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const isMobile = useBreakpointValue({ base: true, md: false });

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <FiHome /> },
    { name: 'Bot Status', path: '/status', icon: <FiActivity /> },
    { name: 'Logs', path: '/logs', icon: <FiFileText /> },
    { name: 'Analytics', path: '/analytics', icon: <FiBarChart /> },
    { name: 'Settings', path: '/settings', icon: <FiSettings /> },
  ];

  return (
    <Box 
      bg={useColorModeValue('white', 'gray.900')} 
      px={4} 
      shadow="sm"
      borderBottom="1px"
      borderColor="gray.200"
    >
      <Container maxW="7xl">
        <Flex h={16} alignItems="center" justifyContent="space-between">
          {/* Logo */}
          <HStack spacing={8} alignItems="center">
            <Box display="flex" alignItems="center" gap={2}>
              <FiMessageSquare size="24" color="blue.500" />
              <Text fontSize="xl" fontWeight="bold" color="blue.500">
                WhatsApp Bot
              </Text>
              <Badge colorScheme="green" variant="subtle">
                v1.0
              </Badge>
            </Box>

            {/* Desktop Navigation */}
            {!isMobile && (
              <HStack as="nav" spacing={4}>
                {navItems.map((item) => (
                  <NavLink key={item.name} to={item.path} icon={item.icon}>
                    {item.name}
                  </NavLink>
                ))}
              </HStack>
            )}
          </HStack>

          {/* Mobile menu button */}
          {isMobile && (
            <IconButton
              size="md"
              icon={isOpen ? <CloseIcon /> : <HamburgerIcon />}
              aria-label="Open Menu"
              display={{ md: 'none' }}
              onClick={() => setIsOpen(!isOpen)}
            />
          )}

          {/* User Menu (Desktop) */}
          {!isMobile && (
            <Menu>
              <MenuButton as={Button} variant="outline" size="sm">
                Admin
              </MenuButton>
              <MenuList>
                <MenuItem>Profile</MenuItem>
                <MenuItem>Logout</MenuItem>
              </MenuList>
            </Menu>
          )}
        </Flex>

        {/* Mobile Navigation */}
        {isMobile && isOpen && (
          <Box pb={4} display={{ md: 'none' }}>
            <HStack as="nav" spacing={4} flexDirection="column" alignItems="stretch">
              {navItems.map((item) => (
                <NavLink key={item.name} to={item.path} icon={item.icon}>
                  {item.name}
                </NavLink>
              ))}
            </HStack>
          </Box>
        )}
      </Container>
    </Box>
  );
}