// Test file for Google Drive service
// This file is for testing purposes only

import { googleDriveService, getGoogleDriveConfig } from './google-drive';

// Mock environment variables for testing
const mockConfig = {
  clientId: 'test-client-id',
  apiKey: 'test-api-key',
  folderId: 'test-folder-id'
};

// Mock Google API
const mockGapi = {
  load: jest.fn(),
  client: {
    init: jest.fn()
  },
  auth2: {
    getAuthInstance: jest.fn(() => ({
      isSignedIn: {
        get: jest.fn(() => true)
      }
    }))
  },
  auth: {
    getToken: jest.fn(() => ({ access_token: 'test-token' }))
  }
};

// Test configuration loading
describe('Google Drive Configuration', () => {
  beforeEach(() => {
    // Reset environment variables
    delete import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_ID;
    delete import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;
    delete import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID;
  });

  it('should throw error when configuration is missing', () => {
    expect(() => getGoogleDriveConfig()).toThrow('Google Drive configuration is missing');
  });

  it('should return configuration when all variables are set', () => {
    import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_ID = mockConfig.clientId;
    import.meta.env.VITE_GOOGLE_DRIVE_API_KEY = mockConfig.apiKey;
    import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID = mockConfig.folderId;

    const config = getGoogleDriveConfig();
    expect(config).toEqual(mockConfig);
  });
});

// Test service initialization
describe('Google Drive Service', () => {
  beforeEach(() => {
    // Reset service state
    googleDriveService['isInitialized'] = false;
    googleDriveService['accessToken'] = null;
    googleDriveService['config'] = null;
  });

  it('should not be ready before initialization', () => {
    expect(googleDriveService.isReady()).toBe(false);
  });

  it('should handle initialization errors gracefully', async () => {
    // Mock window.gapi to be undefined
    const originalGapi = window.gapi;
    delete window.gapi;

    try {
      await expect(googleDriveService.initialize(mockConfig)).rejects.toThrow();
    } finally {
      window.gapi = originalGapi;
    }
  });
});

export {};
