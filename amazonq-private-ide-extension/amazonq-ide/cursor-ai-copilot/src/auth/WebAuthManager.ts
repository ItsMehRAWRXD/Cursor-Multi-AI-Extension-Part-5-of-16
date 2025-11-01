import * as vscode from 'vscode';
import * as puppeteer from 'puppeteer';
import * as path from 'path';

export class WebAuthManager {
    private context: vscode.ExtensionContext;
    private browser: puppeteer.Browser | null = null;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
    }

    async authenticate(): Promise<string> {
        try {
            // Launch browser
            this.browser = await puppeteer.launch({
                headless: false,
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
                userDataDir: path.join(this.context.globalStorageUri.fsPath, 'browser-data')
            });

            const page = await this.browser.newPage();
            
            // Navigate to ChatGPT login
            await page.goto('https://chatgpt.com/auth/login', { waitUntil: 'networkidle2' });
            
            // Wait for user to complete login
            await vscode.window.showInformationMessage(
                'Please complete the login process in the browser window that opened. Click "Continue" when done.',
                'Continue'
            );

            // Wait for successful login by checking for session token
            await page.waitForFunction(() => {
                return document.cookie.includes('session_token') || 
                       localStorage.getItem('session_token') ||
                       sessionStorage.getItem('session_token');
            }, { timeout: 300000 }); // 5 minutes timeout

            // Extract session token
            const sessionToken = await page.evaluate(() => {
                // Try different ways to get the session token
                const cookies = document.cookie.split(';');
                for (const cookie of cookies) {
                    if (cookie.trim().startsWith('session_token=')) {
                        return cookie.trim().split('=')[1];
                    }
                }
                
                // Check localStorage
                const localToken = localStorage.getItem('session_token');
                if (localToken) return localToken;
                
                // Check sessionStorage
                const sessionToken = sessionStorage.getItem('session_token');
                if (sessionToken) return sessionToken;
                
                // Try to extract from network requests
                return null;
            });

            if (!sessionToken) {
                throw new Error('Could not extract session token. Please try logging in again.');
            }

            // Store the token
            await this.context.globalState.update('chatgpt_session_token', sessionToken);
            
            return sessionToken;
        } catch (error) {
            throw new Error(`Authentication failed: ${error}`);
        } finally {
            if (this.browser) {
                await this.browser.close();
                this.browser = null;
            }
        }
    }

    async logout(): Promise<void> {
        try {
            if (this.browser) {
                await this.browser.close();
                this.browser = null;
            }
            
            // Clear stored session token
            await this.context.globalState.update('chatgpt_session_token', null);
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    async isAuthenticated(): Promise<boolean> {
        const token = this.context.globalState.get('chatgpt_session_token', null);
        return token !== null;
    }
}
