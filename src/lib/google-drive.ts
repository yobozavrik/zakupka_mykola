/* global gapi */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const gapi: any;
// Google Drive API service for photo uploads
export interface GoogleDriveConfig {
  clientId: string;
  apiKey: string;
  folderId: string;
}

export interface UploadResult {
  fileId: string;
  webViewLink: string;
  downloadLink: string;
}

class GoogleDriveService {
  private config: GoogleDriveConfig | null = null;
  private accessToken: string | null = null;
  private isInitialized = false;

  async initialize(config: GoogleDriveConfig): Promise<void> {
    this.config = config;
    
    // Load Google API client
    await this.loadGoogleApi();
    
    // Initialize the client
    await new Promise<void>((resolve, reject) => {
      gapi.load('client:auth2', async () => {
        try {
          await gapi.client.init({
            apiKey: config.apiKey,
            clientId: config.clientId,
            scope: 'https://www.googleapis.com/auth/drive.file',
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest']
          });
          
          this.isInitialized = true;
          resolve();
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  private async loadGoogleApi(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Google API'));
      document.head.appendChild(script);
    });
  }

  async authenticate(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Google Drive service not initialized');
    }

    try {
      const authInstance = gapi.auth2.getAuthInstance();
      if (!authInstance.isSignedIn.get()) {
        const result = await authInstance.signIn();
        if (!result.isSignedIn()) {
          throw new Error('Authentication was cancelled by user');
        }
      }
      
      // Retrieve OAuth access token in a robust way
      const clientToken = (gapi.client && gapi.client.getToken && gapi.client.getToken()) || null;
      const legacyToken = (gapi.auth && gapi.auth.getToken && gapi.auth.getToken()) || null;
      const accessToken = clientToken?.access_token || legacyToken?.access_token || null;
      if (!accessToken) {
        throw new Error('Authentication failed to provide an access token');
      }
      this.accessToken = accessToken;
    } catch (error) {
      if (error.message === 'Authentication was cancelled by user') {
        throw error;
      }
      throw new Error('Authentication failed. Please make sure you are signed in to Google.');
    }
  }

  async uploadPhoto(file: File, fileName?: string): Promise<UploadResult> {
    if (!this.isInitialized || !this.accessToken || !this.config) {
      throw new Error('Google Drive service not properly initialized or authenticated');
    }

    const metadata = {
      name: fileName || file.name,
      parents: [this.config.folderId],
      mimeType: file.type
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);

    const response = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`
        },
        body: form
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to upload to Google Drive: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    
    return {
      fileId: result.id,
      webViewLink: result.webViewLink,
      downloadLink: `https://drive.google.com/uc?id=${result.id}`
    };
  }

  async deletePhoto(fileId: string): Promise<void> {
    if (!this.isInitialized || !this.accessToken) {
      throw new Error('Google Drive service not properly initialized or authenticated');
    }

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${this.accessToken}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to delete file from Google Drive: ${response.status}`);
    }
  }

  isReady(): boolean {
    return this.isInitialized && !!this.accessToken;
  }
}

// Global instance
export const googleDriveService = new GoogleDriveService();

// Helper function to get environment variables
export const getGoogleDriveConfig = (): GoogleDriveConfig => {
  const clientId = import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_ID;
  const apiKey = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;
  const folderId = import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID;

  if (!clientId || !apiKey || !folderId) {
    throw new Error('Google Drive configuration is missing. Please check environment variables.');
  }

  return { clientId, apiKey, folderId };
};

// Google API types are defined in src/types/google-api.d.ts
