import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useAuth } from "@userlense/react";
import { SettingsSection } from "./SettingsSection";
import { Toggle } from "./Toggle";
import { Alert } from "../shared/Alert";
import { Modal } from "../shared/Modal";
import type { AddToastOptions } from "../Toast/ToastProvider";

// ─── Section config types ────────────────────────────────────────────────────

/** A toggle switch control */
export interface SettingsToggleControl {
  type: "toggle";
  /** Current checked state */
  checked: boolean;
  /** Called when the toggle is clicked */
  onChange: () => void;
}

/** A button control */
export interface SettingsButtonControl {
  type: "button";
  /** Button label */
  label: string;
  /** Visual variant. Default: "secondary" */
  variant?: "secondary" | "danger";
  /** Called when the button is clicked */
  onClick: () => void;
}

/** A free-form ReactNode control */
export interface SettingsNodeControl {
  type: "node";
  /** Arbitrary content to render in the action slot */
  content: ReactNode;
}

/** Union of all supported control types */
export type SettingsControl =
  | SettingsToggleControl
  | SettingsButtonControl
  | SettingsNodeControl;

/** A single row within a settings section */
export interface SettingsItemConfig {
  /** Stable key for React reconciliation */
  key: string;
  /** Row label */
  label: string;
  /** Supporting description text */
  description?: string;
  /** The interactive control rendered on the right side */
  control: SettingsControl;
}

/** A complete settings section */
export interface SettingsSectionConfig {
  /** Stable key for React reconciliation */
  key: string;
  /** Section heading */
  title: string;
  /** Section subheading */
  description?: string;
  /** Row items */
  items: SettingsItemConfig[];
  /** Extra content appended below the rows */
  footer?: ReactNode;
  /** Override border/background styles for the section card */
  style?: CSSProperties;
}

// ─── Component ───────────────────────────────────────────────────────────────

export interface SettingsViewProps {
  /** Required: forwarded from useToast() in the parent layout */
  addToast: (options: AddToastOptions) => void;
  /**
   * When provided, renders only these sections instead of the built-in defaults.
   * Use this to fully customise the settings page for your project.
   */
  sections?: SettingsSectionConfig[];
  /** Called when "Change password" is clicked. Default: shows a toast. */
  onChangePassword?: () => void;
  /** Called when "Manage sessions" is clicked. Default: shows a toast. */
  onManageSessions?: () => void;
}

// Internal helper: renders a config-driven section
function ConfigSection({ section }: { section: SettingsSectionConfig }) {
  return (
    <SettingsSection
      title={section.title}
      {...(section.description !== undefined ? { description: section.description } : {})}
      {...(section.style !== undefined ? { style: section.style } : {})}
    >
      {section.items.map((item) => (
        <div className="settings-row" key={item.key}>
          <div>
            <div className="settings-row-label">{item.label}</div>
            {item.description !== undefined && (
              <div className="settings-row-desc">{item.description}</div>
            )}
          </div>
          <div className="settings-row-action">
            {item.control.type === "toggle" && (
              <Toggle checked={item.control.checked} onChange={item.control.onChange} />
            )}
            {item.control.type === "button" && (
              <button
                className={`btn btn-${item.control.variant ?? "secondary"} btn-sm`}
                onClick={item.control.onClick}
              >
                {item.control.label}
              </button>
            )}
            {item.control.type === "node" && item.control.content}
          </div>
        </div>
      ))}
      {section.footer !== undefined && section.footer}
    </SettingsSection>
  );
}

interface TogglesState {
  emailNotif: boolean;
  loginAlert: boolean;
  usageWarning: boolean;
  twoFactor: boolean;
}

export function SettingsView({
  addToast,
  sections,
  onChangePassword,
  onManageSessions,
}: SettingsViewProps) {
  const { user } = useAuth();
  const [toggles, setToggles] = useState<TogglesState>({
    emailNotif: true,
    loginAlert: true,
    usageWarning: true,
    twoFactor: false,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Config-based rendering
  if (sections !== undefined) {
    return (
      <div className="animate-fade">
        {sections.map((section) => (
          <ConfigSection key={section.key} section={section} />
        ))}
      </div>
    );
  }

  // Built-in defaults
  const toggle = (key: keyof TogglesState) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
    addToast({ type: "success", title: "Setting updated", message: "Change has been saved." });
  };

  const notifItems: { key: keyof TogglesState; label: string; desc: string }[] = [
    { key: "emailNotif", label: "Email Notifications", desc: "Important account updates" },
    { key: "loginAlert", label: "Login Alerts", desc: "When a new device signs in" },
    { key: "usageWarning", label: "Usage Warning", desc: "When limit reaches 80%" },
  ];

  const handleChangePassword = () => {
    if (onChangePassword !== undefined) {
      onChangePassword();
    } else {
      addToast({ type: "info", title: "Change password", message: "A reset link has been sent to your email." });
    }
  };

  const handleManageSessions = () => {
    if (onManageSessions !== undefined) {
      onManageSessions();
    } else {
      addToast({ type: "warning", title: "Sessions", message: "Active sessions listed." });
    }
  };

  return (
    <div className="animate-fade">
      <SettingsSection
        title="Account Information"
        description="Update your name, email and profile details"
      >
        <div className="form-row" style={{ marginBottom: 16 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">First name</label>
            <input className="form-input" placeholder="First name" />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Last name</label>
            <input className="form-input" placeholder="Last name" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Email address</label>
          <input className="form-input" defaultValue={user?.email ?? ""} />
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() =>
            addToast({ type: "success", title: "Saved", message: "Your profile has been updated." })
          }
        >
          Save Changes
        </button>
      </SettingsSection>

      <SettingsSection
        title="Notifications"
        description="Choose which events you want to be notified about"
      >
        {notifItems.map((item) => (
          <div className="settings-row" key={item.key}>
            <div>
              <div className="settings-row-label">{item.label}</div>
              <div className="settings-row-desc">{item.desc}</div>
            </div>
            <div className="settings-row-action">
              <Toggle
                checked={toggles[item.key]}
                onChange={() => toggle(item.key)}
              />
            </div>
          </div>
        ))}
      </SettingsSection>

      <SettingsSection
        title="Security"
        description="Password and two-factor authentication"
      >
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Password</div>
            <div className="settings-row-desc">Update your account password</div>
          </div>
          <div className="settings-row-action">
            <button className="btn btn-secondary btn-sm" onClick={handleChangePassword}>
              Change
            </button>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Two-Factor Authentication</div>
            <div className="settings-row-desc">
              {toggles.twoFactor
                ? "Enabled — protected with TOTP"
                : "Disabled — make your account more secure"}
            </div>
          </div>
          <div className="settings-row-action">
            <Toggle checked={toggles.twoFactor} onChange={() => toggle("twoFactor")} />
          </div>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Active Sessions</div>
            <div className="settings-row-desc">Manage devices signed into your account</div>
          </div>
          <div className="settings-row-action">
            <button className="btn btn-secondary btn-sm" onClick={handleManageSessions}>
              Manage
            </button>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Danger Zone"
        description="These actions cannot be undone"
        style={{ borderColor: "#fecaca" }}
      >
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Delete Account</div>
            <div className="settings-row-desc">
              All your data will be permanently deleted
            </div>
          </div>
          <div className="settings-row-action">
            <button
              className="btn btn-danger btn-sm"
              onClick={() => setShowDeleteModal(true)}
            >
              Delete Account
            </button>
          </div>
        </div>
      </SettingsSection>

      {showDeleteModal && (
        <Modal
          title="Are you sure you want to delete your account?"
          description="This action is irreversible. Your account and all associated data will be permanently deleted."
          body={
            <Alert
              type="error"
              title="Warning"
              description="Your active subscription will be immediately cancelled with no refund."
            />
          }
          footer={
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setShowDeleteModal(false);
                  addToast({
                    type: "error",
                    title: "Deletion request received",
                    message: "A confirmation has been sent to your email.",
                  });
                }}
              >
                Permanently Delete Account
              </button>
            </>
          }
          onClose={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}
