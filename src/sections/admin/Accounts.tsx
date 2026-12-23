import { useEffect, useRef, useState } from 'react';
import type { AdminRole, AdminUser } from '@/lib/types';
import {
  AdminHeader,
  DataTable,
  Notice,
  Panel,
  Toast,
  Toggle,
  btnGold,
  btnOutline,
  inputClass,
  tdClass,
  thClass,
} from './ui';
import { ADMIN_USERS } from './demoData';

const ROLE_LABELS: Record<AdminRole, string> = {
  owner: 'Pemilik',
  admin: 'Pentadbir',
  editor: 'Editor',
  teacher: 'Guru',
  viewer: 'Pelihat',
};

const ROLE_KEYS = Object.keys(ROLE_LABELS) as AdminRole[];

function cloneUsers(source: AdminUser[]): AdminUser[] {
  return source.map((user) => ({ ...user }));
}

export default function Accounts() {
  const [users, setUsers] = useState<AdminUser[]>(() => cloneUsers(ADMIN_USERS));
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const patch = (id: string, changes: Partial<AdminUser>) => {
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, ...changes } : user)));
  };

  const invite = (email: string, role: AdminRole) => {
    const newUser: AdminUser = {
      id: `u-${Date.now()}`,
      email,
      name: email.split('@')[0] ?? 'Akaun baharu',
      role,
      active: false,
    };
    setUsers((prev) => [...prev, newUser]);
    setInviteOpen(false);
    setToast(`Jemputan demo direkod untuk ${email} — tiada e-mel dihantar.`);
  };

  return (
    <div className="grid gap-8">
      <AdminHeader
        eyebrow="Akaun"
        title="Akses pentadbir"
        intro="Empat akaun demo. Peranan menentukan skrin yang boleh dibuka. Pemilik tidak boleh dinyahaktifkan."
        actions={
          <button type="button" onClick={() => setInviteOpen(true)} className={btnGold}>
            Jemput akaun
          </button>
        }
      />

      <Panel
        title="Pengguna"
        description="Perubahan hanya dalam memori pelayar. Tiada akaun sebenar diwujudkan."
        bodyClassName="overflow-hidden"
      >
        <div className="hidden md:block">
          <DataTable minWidth="min-w-[760px]">
            <thead>
              <tr>
                <th scope="col" className={`${thClass} sticky left-0 z-10 border-r border-line`}>
                  Pengguna
                </th>
                <th scope="col" className={thClass}>
                  E-mel
                </th>
                <th scope="col" className={`${thClass} w-[170px]`}>
                  Peranan
                </th>
                <th scope="col" className={`${thClass} w-[120px]`}>
                  Aktif
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className={`${tdClass} sticky left-0 z-10 border-r border-line bg-surface`}>
                    <p className="text-sm text-ink">{user.name}</p>
                    {user.role === 'owner' && <OwnerNote />}
                  </td>
                  <td className={`${tdClass} whitespace-nowrap text-xs`}>{user.email}</td>
                  <td className={tdClass}>
                    <RoleSelect user={user} onChange={(role) => patch(user.id, { role })} />
                  </td>
                  <td className={tdClass}>
                    <ActiveControl user={user} onChange={(active) => patch(user.id, { active })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </div>

        <ul className="md:hidden">
          {users.map((user) => (
            <li key={user.id} className="grid gap-3 border-b border-line px-4 py-4 last:border-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-ink">{user.name}</p>
                  <p className="mt-0.5 break-all text-xs text-muted">{user.email}</p>
                  {user.role === 'owner' && <OwnerNote />}
                </div>
                <ActiveControl user={user} onChange={(active) => patch(user.id, { active })} />
              </div>
              <RoleSelect
                user={user}
                onChange={(role) => patch(user.id, { role })}
                stacked
              />
            </li>
          ))}
        </ul>
      </Panel>

      <Notice tone="info" title="Peranan dalam demo">
        Pemilik: semua. Pentadbir: pautan, analitik, SPDK, akaun. Editor: pautan dan analitik. Guru:
        konsol SPDK. Pelihat: baca sahaja. Tiada kebenaran sebenar diuatkuasakan di sini.
      </Notice>

      <InviteDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={invite}
      />

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

function OwnerNote() {
  return (
    <p className="mt-0.5 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
      Pemilik
    </p>
  );
}

function RoleSelect({
  user,
  onChange,
  stacked,
}: {
  user: AdminUser;
  onChange: (role: AdminRole) => void;
  stacked?: boolean;
}) {
  const isOwner = user.role === 'owner';
  return (
    <label className={stacked ? 'grid gap-1 text-xs text-ink-soft' : 'block'}>
      <span className={stacked ? undefined : 'sr-only'}>Peranan {user.name}</span>
      <select
        value={user.role}
        disabled={isOwner}
        onChange={(event) => onChange(event.target.value as AdminRole)}
        className={`${inputClass} pr-7 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {ROLE_KEYS.map((role) => (
          <option key={role} value={role}>
            {ROLE_LABELS[role]}
          </option>
        ))}
      </select>
    </label>
  );
}

function ActiveControl({
  user,
  onChange,
}: {
  user: AdminUser;
  onChange: (active: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Toggle
        checked={user.active}
        onChange={onChange}
        label={`Aktifkan ${user.name}`}
        disabled={user.role === 'owner'}
        disabledHint="Pemilik tidak boleh dinyahaktifkan"
      />
      <span className="text-[11px] text-muted">{user.active ? 'Aktif' : 'Menunggu'}</span>
    </div>
  );
}

function InviteDialog({
  open,
  onClose,
  onInvite,
}: {
  open: boolean;
  onClose: () => void;
  onInvite: (email: string, role: AdminRole) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      setEmail('');
      setRole('editor');
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="invite-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] max-w-none rounded-media border border-line bg-surface p-0 text-ink shadow-paper backdrop:bg-ink/50"
    >
      <form
        className="grid gap-4 px-5 py-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!email.trim()) return;
          onInvite(email.trim(), role);
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Jemputan</p>
            <h2 id="invite-title" className="mt-2 font-display text-xl leading-tight">
              Jemput akaun
            </h2>
          </div>
          <span className="rounded-full border border-line-strong bg-canvas-warm px-2 py-0.5 font-condensed text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Demo
          </span>
        </div>

        <label className="grid gap-1.5 text-sm">
          <span className="text-ink-soft">E-mel</span>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@smkkj.demo"
            className={`${inputClass} h-10`}
          />
        </label>

        <label className="grid gap-1.5 text-sm">
          <span className="text-ink-soft">Peranan</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as AdminRole)}
            className={`${inputClass} h-10 pr-7`}
          >
            {ROLE_KEYS.filter((key) => key !== 'owner').map((key) => (
              <option key={key} value={key}>
                {ROLE_LABELS[key]}
              </option>
            ))}
          </select>
        </label>

        <p className="text-xs text-muted">
          Akaun demo tidak dicipta di pelayan dan tiada e-mel dihantar.
        </p>

        <div className="mt-1 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnOutline}>
            Batal
          </button>
          <button type="submit" className={btnGold}>
            Hantar jemputan
          </button>
        </div>
      </form>
    </dialog>
  );
}
