


export class GeminiVideoService {
  private static instance: GeminiVideoService;
  
  private constructor() {}

  static getInstance() {
    if (!this.instance) this.instance = new GeminiVideoService();
    return this.instance;
  }

  async checkAuth(): Promise<boolean> {
    // @ts-ignore
    if (typeof window.aistudio !== 'undefined') {
      // @ts-ignore
      return await window.aistudio.hasSelectedApiKey();
    }
    return false;
  }

  async openAuth(): Promise<void> {
    // @ts-ignore
    if (typeof window.aistudio !== 'undefined') {
      // @ts-ignore
      await window.aistudio.openSelectKey();
    }
  }

  async generateVideo(
    prompt: string, 
    startImageBase64?: string, 
    referenceImages?: string[],
    config?: { aspectRatio: '16:9' | '9:16', resolution: '720p' | '1080p' }
  ): Promise<string> {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, startImageBase64, referenceImages, config })
    });
    
    if (!res.ok) {
        let err;
        try { err = await res.json(); } catch(e) {}
        
        if (err?.error?.includes("GEMINI_API_KEY") || err?.error?.includes("Requested entity was not found")) {
             await this.openAuth();
             throw new Error("AUTH_REQUIRED");
        }
        throw new Error(err?.error || "Generation failed");
    }
    
    const { operationName } = await res.json();
    
    // Poll the status
    while (true) {
        await new Promise(r => setTimeout(r, 5000));
        const statusRes = await fetch(`/api/status?operationName=${encodeURIComponent(operationName)}`);
        if (!statusRes.ok) {
            throw new Error('Failed to fetch status');
        }
        const statusData = await statusRes.json();
        
        if (statusData.done) {
            if (statusData.error) throw new Error(statusData.error);
            const downloadLink = statusData.downloadLink;
            return `/api/download?url=${encodeURIComponent(downloadLink)}`;
        }
    }
  }
}
