interface UnsavedChangesModalProps {
  mode: 'leave' | 'switch_tab' | null;
  onDiscard: () => void;
  onSaveAndContinue: () => void;
  onKeepEditing: () => void;
}

export function UnsavedChangesModal({
  mode,
  onDiscard,
  onSaveAndContinue,
  onKeepEditing,
}: UnsavedChangesModalProps) {
  if (!mode) return null;

  const isTabSwitch = mode === 'switch_tab';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-modal-title"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[16px] shadow-[0px_12px_40px_0px_rgba(0,0,0,0.22)] border border-[#e2e0e6] p-[24px] flex flex-col gap-[16px]">
        <div className="flex flex-col gap-[8px]">
          <h2 id="unsaved-modal-title" className="text-[18px] font-semibold text-[#18171d]">
            {isTabSwitch ? 'Save changes to availability?' : 'Save your changes?'}
          </h2>
          <p className="text-[14px] leading-[21px] text-[#5f5f69]">
            {isTabSwitch
              ? 'You changed your weekly hours. Save them before switching to Pricing?'
              : 'You changed your weekly hours. If you leave now, your edits won’t be saved.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-[10px]">
          <button
            type="button"
            onClick={onDiscard}
            className="h-[42px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[14px] font-semibold text-[#18171d]"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSaveAndContinue}
            className="h-[42px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[14px] font-semibold text-white"
          >
            {isTabSwitch ? 'Save availability' : 'Save and leave'}
          </button>
        </div>

        <button
          type="button"
          onClick={onKeepEditing}
          className="text-[13px] font-medium text-[#5f5f69] hover:text-[#18171d] text-center"
        >
          {isTabSwitch ? 'Stay on Availability' : 'Keep editing'}
        </button>
      </div>
    </div>
  );
}
