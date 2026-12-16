interface EmailChipProps {
  value: string;
  onEdit: () => void;
}

export function EmailChip({ value, onEdit }: EmailChipProps) {
  return (
    <div className="flex items-center justify-between h-[56px] w-full px-[16px] rounded-[8px] bg-[#f1f0ec]">
      <span className="text-[16px] font-normal leading-[24px] text-[#353241] truncate pr-3">
        {value}
      </span>
      <button
        type="button"
        onClick={onEdit}
        className="text-[16px] font-semibold leading-[24px] text-[#18171d] hover:opacity-75 shrink-0"
      >
        Edit
      </button>
    </div>
  );
}
