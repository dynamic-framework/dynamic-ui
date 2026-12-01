import { PropsWithChildren } from 'react';
export type PropsOtp = PropsWithChildren<{
    /**
     * Called with the entered OTP when the user submits a code of the expected
     * length. Use the received value to verify it.
     */
    action: (otp: string) => Promise<void> | void;
    isLoading?: boolean;
    className?: string;
    otpSize?: number;
    seconds?: number;
    texts?: {
        submit?: string;
        title?: string;
        contact?: string | React.ReactNode;
        resendText?: string;
        invalidCode?: string;
    };
}>;
export default function DOtp({ className, action, isLoading, otpSize, texts: textsProp, seconds, }: PropsOtp): import("react").JSX.Element;
