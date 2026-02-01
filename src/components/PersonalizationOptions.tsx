'use client';

import { useState } from 'react';
import { Heart, Image, Gift, Check, MessageSquare } from 'lucide-react';

interface PersonalizationState {
    loveNote: boolean;
    loveNoteText: string;
    photoFrame: boolean;
    giftWrap: boolean;
}

interface PersonalizationOptionsProps {
    onUpdate?: (state: PersonalizationState, totalAddOn: number) => void;
    showBadge?: boolean;
}

export function PersonalizationOptions({ onUpdate, showBadge = true }: PersonalizationOptionsProps) {
    const [options, setOptions] = useState<PersonalizationState>({
        loveNote: false,
        loveNoteText: '',
        photoFrame: false,
        giftWrap: false,
    });

    const calculateAddOn = (state: PersonalizationState) => {
        let total = 0;
        if (state.photoFrame) total += 199;
        if (state.giftWrap) total += 99;
        return total;
    };

    const handleToggle = (key: keyof PersonalizationState) => {
        if (key === 'loveNoteText') return;
        const newState = { ...options, [key]: !options[key] };
        setOptions(newState);
        onUpdate?.(newState, calculateAddOn(newState));
    };

    const handleNoteChange = (text: string) => {
        const newState = { ...options, loveNoteText: text };
        setOptions(newState);
        onUpdate?.(newState, calculateAddOn(newState));
    };

    const hasAnyPersonalization = options.loveNote || options.photoFrame || options.giftWrap;
    const addonTotal = calculateAddOn(options);

    return (
        <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 border border-pink-100">
            {/* Header with Badge */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
                        Make it Special
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">Add a personal touch to your gift</p>
                </div>

                {/* "This for you love" Badge Preview */}
                {showBadge && hasAnyPersonalization && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full text-sm font-medium shadow-md animate-pulse">
                        <Heart className="w-3.5 h-3.5 fill-current" />
                        This for you love
                    </div>
                )}
            </div>

            {/* Options */}
            <div className="space-y-4">
                {/* Love Note - FREE */}
                <div
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${options.loveNote
                            ? 'border-pink-400 bg-white shadow-sm'
                            : 'border-gray-200 bg-white hover:border-pink-200'
                        }`}
                    onClick={() => handleToggle('loveNote')}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${options.loveNote ? 'bg-pink-100' : 'bg-gray-100'
                                }`}>
                                <MessageSquare className={`w-5 h-5 ${options.loveNote ? 'text-pink-600' : 'text-gray-500'}`} />
                            </div>
                            <div>
                                <span className="font-medium text-gray-900">Love Note</span>
                                <p className="text-xs text-gray-500">Add a personal message</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-emerald-600">FREE</span>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${options.loveNote
                                    ? 'bg-pink-500 border-pink-500'
                                    : 'border-gray-300'
                                }`}>
                                {options.loveNote && <Check className="w-4 h-4 text-white" />}
                            </div>
                        </div>
                    </div>

                    {/* Text Input for Love Note */}
                    {options.loveNote && (
                        <div className="mt-4" onClick={(e) => e.stopPropagation()}>
                            <textarea
                                value={options.loveNoteText}
                                onChange={(e) => handleNoteChange(e.target.value)}
                                placeholder="Write your message here... ❤️"
                                className="w-full p-3 border border-pink-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-pink-400"
                                rows={3}
                                maxLength={200}
                            />
                            <div className="text-xs text-gray-400 text-right mt-1">
                                {options.loveNoteText.length}/200
                            </div>
                        </div>
                    )}
                </div>

                {/* Photo Frame - ₹199 */}
                <div
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${options.photoFrame
                            ? 'border-pink-400 bg-white shadow-sm'
                            : 'border-gray-200 bg-white hover:border-pink-200'
                        }`}
                    onClick={() => handleToggle('photoFrame')}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${options.photoFrame ? 'bg-purple-100' : 'bg-gray-100'
                                }`}>
                                <Image className={`w-5 h-5 ${options.photoFrame ? 'text-purple-600' : 'text-gray-500'}`} />
                            </div>
                            <div>
                                <span className="font-medium text-gray-900">Custom Photo Frame</span>
                                <p className="text-xs text-gray-500">Add your favorite photo</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-900">+₹199</span>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${options.photoFrame
                                    ? 'bg-pink-500 border-pink-500'
                                    : 'border-gray-300'
                                }`}>
                                {options.photoFrame && <Check className="w-4 h-4 text-white" />}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Premium Gift Wrap - ₹99 */}
                <div
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${options.giftWrap
                            ? 'border-pink-400 bg-white shadow-sm'
                            : 'border-gray-200 bg-white hover:border-pink-200'
                        }`}
                    onClick={() => handleToggle('giftWrap')}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${options.giftWrap ? 'bg-rose-100' : 'bg-gray-100'
                                }`}>
                                <Gift className={`w-5 h-5 ${options.giftWrap ? 'text-rose-600' : 'text-gray-500'}`} />
                            </div>
                            <div>
                                <span className="font-medium text-gray-900">Premium Gift Wrap</span>
                                <p className="text-xs text-gray-500">Luxury packaging with ribbon</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-900">+₹99</span>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${options.giftWrap
                                    ? 'bg-pink-500 border-pink-500'
                                    : 'border-gray-300'
                                }`}>
                                {options.giftWrap && <Check className="w-4 h-4 text-white" />}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Total Add-on Cost */}
            {addonTotal > 0 && (
                <div className="mt-6 pt-4 border-t border-pink-200 flex items-center justify-between">
                    <span className="text-gray-600">Personalization Total:</span>
                    <span className="text-lg font-bold text-pink-600">+₹{addonTotal}</span>
                </div>
            )}
        </div>
    );
}
