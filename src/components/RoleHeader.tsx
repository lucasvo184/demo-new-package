import { Role } from '../types/role';

export default function RoleHeader(props: {
  role: Role;
  onChange: (role: Role) => void;
}) {
  const { role, onChange } = props;

  const tabs: Role[] = ['Admin', 'Doctor', 'Patient'];

  return (
    <header className="bg-white border-b-[0.5px] border-outline-variant/30">
      <div className="max-w-[1100px] mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-on-surface">Clinical Architect</div>
          <div className="text-[12px] text-on-surface-variant/70">
            Chọn role để chuyển màn hình
          </div>
        </div>

        <nav className="flex gap-6" aria-label="Role tabs">
          {tabs.map((r) => {
            const active = r === role;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onChange(r)}
                className={`pb-2 text-[13px] font-medium transition-colors ${
                  active
                    ? 'text-[#1D9E75] border-b-2 border-[#1D9E75]'
                    : 'text-on-surface-variant/60 hover:text-on-surface-variant'
                }`}
              >
                {r}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

