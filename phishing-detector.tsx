"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, AlertTriangle, CheckCircle, Search } from "lucide-react";

export default function PhishingDetector() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<{ isPhishing: boolean; reason: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidUrl, setIsValidUrl] = useState(true);

  // Validate URL format
  const validateUrl = (input: string) => {
    try {
      const parsedUrl = new URL(input.startsWith('http') ? input : `http://${input}`);
      return parsedUrl.hostname.includes('.');
    } catch (e) {
      return false;
    }
  };

  // Check for phishing patterns
  const analyzeUrl = (inputUrl: string) => {
    const urlObj = new URL(inputUrl.startsWith('http') ? inputUrl : `http://${inputUrl}`);
    const hostname = urlObj.hostname.toLowerCase();
    
    // Common phishing indicators
    const suspiciousPatterns = [
      /\d{4,}/, // Long sequences of numbers
      /@/, // @ symbol in hostname
      /-+\./, // Dashes followed by dots
      /\.(tk|ml|ga|cf)$/ // Suspicious TLDs
    ];
    
    const ipPattern = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/; // IP address
    
    // Check for suspicious patterns
    if (ipPattern.test(hostname)) {
      return { isPhishing: true, reason: "URL uses IP address instead of domain name" };
    }
    
    if (suspiciousPatterns.some(pattern => pattern.test(hostname))) {
      return { isPhishing: true, reason: "Suspicious patterns detected in URL" };
    }
    
    // Check for too many subdomains
    if (hostname.split('.').length > 4) {
      return { isPhishing: true, reason: "Unusually long domain structure" };
    }
    
    // Check for recently created domains (basic check)
    const domainParts = hostname.split('.');
    const mainDomain = domainParts[domainParts.length - 2];
    if (mainDomain && mainDomain.length < 3) {
      return { isPhishing: true, reason: "Unusually short domain name" };
    }
    
    return { isPhishing: false, reason: "No suspicious patterns detected" };
  };

  const handleSubmit = () => {
    if (!validateUrl(url)) {
      setIsValidUrl(false);
      return;
    }
    
    setIsValidUrl(true);
    setIsLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const analysisResult = analyzeUrl(url);
      setResult(analysisResult);
      setIsLoading(false);
    }, 800);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    if (result) setResult(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold">Phishing Link Detector</CardTitle>
          <CardDescription>
            Check if a URL is potentially malicious or phishing
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="url-input" className="text-sm font-medium">
              Enter URL to check
            </label>
            <div className="flex space-x-2">
              <Input
                id="url-input"
                placeholder="https://example.com"
                value={url}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                className={!isValidUrl ? "border-red-500" : ""}
              />
              <Button 
                onClick={handleSubmit} 
                disabled={isLoading || !url.trim()}
                className="flex items-center"
              >
                {isLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span className="ml-2">Check</span>
              </Button>
            </div>
            {!isValidUrl && (
              <p className="text-sm text-red-500">Please enter a valid URL</p>
            )}
          </div>
          
          {result && (
            <div className={`p-4 rounded-lg ${result.isPhishing ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
              <div className="flex items-start">
                {result.isPhishing ? (
                  <AlertTriangle className="h-6 w-6 text-red-600 mt-0.5 flex-shrink-0" />
                ) : (
                  <CheckCircle className="h-6 w-6 text-green-600 mt-0.5 flex-shrink-0" />
                )}
                <div className="ml-3">
                  <h3 className={`font-medium ${result.isPhishing ? 'text-red-800' : 'text-green-800'}`}>
                    {result.isPhishing ? 'Potential Phishing Detected' : 'URL Appears Safe'}
                  </h3>
                  <p className={`text-sm ${result.isPhishing ? 'text-red-700' : 'text-green-700'}`}>
                    {result.reason}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex flex-col items-center">
          <div className="text-sm text-gray-500 text-center">
            <p>This tool uses heuristic analysis to detect potential phishing links.</p>
            <p className="mt-1">Always exercise caution when clicking unknown links.</p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
