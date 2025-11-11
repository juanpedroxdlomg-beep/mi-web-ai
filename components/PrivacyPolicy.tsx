import React from 'react';
import { Button } from './common/Button';

interface PrivacyPolicyProps {
  onNavigateToHome: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onNavigateToHome }) => {

  const policyText = `
Privacy Policy for General AI Scaling
Last Updated: ${new Date().toLocaleDateString()}

1. Introduction
Welcome to General AI Scaling. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application.

2. Information We Collect
We may collect information about you in a variety of ways. The information we may collect includes:
- Personal Data: Personally identifiable information, such as your name, email address, that you voluntarily give to us when you register with the application.
- Derivative Data: Information our servers automatically collect when you access the application, such as your IP address, browser type, operating system, access times, and the pages you have viewed directly before and after accessing the application.
- Uploaded Data: We may collect files, images, and other content you upload to the service for processing by our AI models.

3. Use of Your Information
Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you to:
- Create and manage your account.
- Process your uploaded content through our AI models to provide the requested services.
- Email you regarding your account or order.
- Monitor and analyze usage and trends to improve your experience with the application.

4. Disclosure of Your Information
We do not share your information with third parties except as described in this Privacy Policy. We may share information we have collected about you in certain situations. Your information may be disclosed as follows:
- By Law or to Protect Rights: If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others.

5. Security of Your Information
We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.

6. Contact Us
If you have questions or comments about this Privacy Policy, please contact us at: support@generalaiscaling.com
  `.trim();

  const handleDownload = () => {
    const blob = new Blob([policyText], { type: 'text/plain;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = "Privacy-Policy-General-AI-Scaling.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  };


  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Política de Privacidad</h1>
        <div className="bg-white p-8 rounded-lg shadow-md">
          <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed">
            {policyText}
          </pre>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={onNavigateToHome} variant="secondary">
                Volver a la página principal
            </Button>
            <Button onClick={handleDownload} variant="primary">
                Descargar Política
            </Button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;