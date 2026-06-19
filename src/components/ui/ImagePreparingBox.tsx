// src/components/ui/ImagePreparingBox.tsx
//
// 아직 실제 이미지 에셋이 준비되지 않은 영역에 보여줄 공통 placeholder 컴포넌트임.
// 리디자인 단계에서 이미지 경로 깨짐을 막고, 나중에 실제 이미지로 교체할 위치를 명확히 표시함.

import { ImageIcon, Sparkles } from "lucide-react"; // placeholder 장식 아이콘으로 사용함

type ImagePreparingBoxProps = {
  label?: string;
  desc?: string;
  className?: string;
  dark?: boolean;
}; // 이미지 준비 중 박스에서 사용할 props 타입임

export default function ImagePreparingBox({
  label = "이미지 준비 중",
  desc = "Asset preparing",
  className = "",
  dark = false,
}: ImagePreparingBoxProps) {
  return (
    <div
      className={[
        "relative flex h-full w-full overflow-hidden rounded-[inherit]",
        dark
          ? "bg-[linear-gradient(135deg,#2f261c_0%,#5b3c17_48%,#1f1912_100%)]"
          : "bg-[linear-gradient(135deg,#fff8ed_0%,#ead6b7_48%,#f7efe2_100%)]",
        className,
      ].join(" ")}
    >
      {/* placeholder 배경 영역임 */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_20%,rgba(255,228,174,0.42),rgba(255,228,174,0)_34%)]" />
      <div className="pointer-events-none absolute left-[-80px] top-[-80px] h-[180px] w-[180px] rounded-full bg-white/20 blur-[40px]" />
      <div className="pointer-events-none absolute bottom-[-90px] right-[-80px] h-[190px] w-[190px] rounded-full bg-[#c79a54]/25 blur-[50px]" />

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-5 text-center">
        {/* placeholder 안내 문구 영역임 */}
        <div
          className={[
            "mb-3 flex h-12 w-12 items-center justify-center rounded-full border",
            dark
              ? "border-[#e7c57d]/45 bg-white/10 text-[#f0ca82]"
              : "border-[#d9be93] bg-white/55 text-[#a36f28]",
          ].join(" ")}
        >
          <ImageIcon size={23} />
        </div>

        <p
          className={[
            "break-keep text-[17px] font-black tracking-[-0.03em]",
            dark ? "text-white" : "text-[#4b351d]",
          ].join(" ")}
        >
          {label}
        </p>

        <p
          className={[
            "mt-1 text-[12px] font-bold tracking-[0.12em]",
            dark ? "text-white/62" : "text-[#9b856c]",
          ].join(" ")}
        >
          {desc}
        </p>

        <Sparkles
          size={15}
          className={[
            "absolute right-5 top-5",
            dark ? "text-[#f0ca82]" : "text-[#b9893e]",
          ].join(" ")}
        />
      </div>
    </div>
  );
}