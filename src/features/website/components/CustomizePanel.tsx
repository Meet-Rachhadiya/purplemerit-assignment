import type {
  WebsiteAppearance,
  WebsiteFontFamily,
  WebsiteThemeColor,
} from '../../../types/auth';
import { FONT_OPTIONS, THEME_COLOR_PRESETS } from '../constants/themeOptions';
import { CreditCard, Image as ImageIcon, Link2 } from 'lucide-react';

interface CustomizePanelProps {
  appearance: WebsiteAppearance;
  onColorChange: (color: WebsiteThemeColor) => void;
  onFontChange: (font: WebsiteFontFamily) => void;
}

const VALUE_PROPS = [
  {
    icon: ImageIcon,
    text: 'Post exclusive content for your subscribers',
  },
  {
    icon: CreditCard,
    text: 'Sell memberships & one-off unlocks',
  },
  {
    icon: Link2,
    text: 'Replace every other bio link with this one',
  },
];

export function CustomizePanel({
  appearance,
  onColorChange,
  onFontChange,
}: CustomizePanelProps) {
  return (
    <div className="flex flex-col gap-[13px] w-full">
      {/* Main Customize Card (1:2457) */}
      <div className="bg-white border border-[#e2e0e6] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.06)] p-[24px] sm:p-[29px] flex flex-col gap-[24px]">
        <div className="flex flex-col gap-[6px]">
          <h2 className="text-[20px] font-semibold leading-[24px] text-[#353241]">
            Make it yours
          </h2>
          <p className="text-[14px] leading-[18px] text-[#5f5f69]">
            Pick a look for your site. You can change this anytime.
          </p>
        </div>

        {/* Color Picker */}
        <div className="flex flex-col gap-[14px]">
          <span className="text-[14px] font-semibold leading-[16px] text-[#353241]">
            Color
          </span>
          <div className="flex items-start gap-[16px] flex-wrap">
            {THEME_COLOR_PRESETS.map((preset) => {
              const selected = appearance.color === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onColorChange(preset.id)}
                  className="flex flex-col items-center gap-[6px] group focus:outline-none"
                >
                  <span
                    className={`size-[48px] rounded-full flex items-center justify-center transition-all ${
                      selected
                        ? 'border-[2px] border-[#18171d] p-[3px] bg-white'
                        : 'hover:scale-[1.03]'
                    }`}
                  >
                    <span
                      className="size-full rounded-full block"
                      style={{ backgroundColor: preset.primary }}
                    />
                  </span>
                  <span
                    className={`text-[12px] leading-[14px] ${
                      selected ? 'font-semibold text-[#353241]' : 'font-normal text-[#5f5f69]'
                    }`}
                  >
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Picker */}
        <div className="flex flex-col gap-[14px]">
          <span className="text-[14px] font-semibold leading-[16px] text-[#353241]">
            Font
          </span>
          <div className="flex flex-col gap-[10px]">
            {FONT_OPTIONS.map((font) => {
              const selected = appearance.font === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onFontChange(font.id)}
                  style={{ fontFamily: font.cssFamily }}
                  className={`h-[45px] w-full px-[15px] rounded-[8px] flex items-center transition-colors ${
                    selected
                      ? 'border-[1.5px] border-[#18171d] bg-white'
                      : 'border border-transparent bg-[#f1f0ec] hover:bg-[#eae8e2]'
                  }`}
                >
                  <div className="flex items-center gap-[12px]">
                    <span className="text-[18px] font-semibold text-[#353241]">Aa</span>
                    <span className="text-[14px] font-medium text-[#353241]">{font.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Value Props Card (1:2495) */}
      <div className="bg-white border border-[#e2e0e6] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.06)] p-[24px] sm:p-[29px]">
        <ul className="flex flex-col gap-[24px]">
          {VALUE_PROPS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-[12px]">
              <Icon className="size-[19px] text-[#353241] shrink-0" strokeWidth={1.75} />
              <span className="text-[14px] leading-[19px] text-[#353241]">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
