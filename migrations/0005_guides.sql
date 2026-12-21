CREATE TABLE IF NOT EXISTS guides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_guides_status ON guides(status);
CREATE INDEX IF NOT EXISTS idx_guides_category ON guides(category);
CREATE INDEX IF NOT EXISTS idx_guides_updated ON guides(updated_at);

INSERT OR IGNORE INTO guides (slug,title,category,excerpt,content,status) VALUES
('secure-your-windows-pc','How to secure your Windows PC','Security & Privacy','A practical checklist to improve the security of a Windows computer.','Keep Windows and installed apps updated through their official update tools.

Use Windows Security and keep real-time protection enabled. Avoid running multiple real-time antivirus products at the same time.

Use a standard user account for everyday work and reserve administrator access for changes that need it.

Turn on multi-factor authentication for important accounts, use unique passwords with a password manager, and never share verification codes.

Back up important files regularly to a separate location and test that you can restore them.

Be cautious with unexpected attachments, links, remote-access requests and software downloads. If you suspect compromise, disconnect the affected device from the network and seek trusted support.', 'published'),
('fix-common-wifi-problems','Troubleshoot common Wi-Fi problems','Networking','Work through these safe checks when a device cannot connect or Wi-Fi feels slow.','Check whether the issue affects one device or every device. If only one device is affected, turn its Wi-Fi off and on and reconnect to the correct network.

Move closer to the router and check whether walls or interference may be weakening the signal.

Restart the router using its normal power procedure. Allow it to finish starting before testing again. Avoid pressing the factory-reset button unless you have the configuration details and intend to erase the setup.

Check whether other devices can access the internet. If none can, the issue may involve the router, modem or internet provider.

Do not share your Wi-Fi password publicly. If the connection remains unreliable, record the affected devices, error messages and when the issue began before contacting support.', 'published'),
('macos-update-and-backup-basics','macOS updates and backup basics','macOS','Learn how to update a Mac safely and keep important files backed up.','Before a major update, connect your Mac to power and make sure you have a recent backup. Keep enough free storage for the update to download and install.

Open System Settings, choose General, then Software Update. Review the available update and follow the on-screen instructions. Menu names can vary slightly by macOS version.

For a local backup, connect an external drive and configure Time Machine in System Settings. Keep the backup drive secure and disconnect it when not backing up if practical.

Do not interrupt an update while the Mac is installing. If an update repeatedly fails, note the macOS version and exact error message before troubleshooting further.', 'published'),
('protect-your-email-and-cloud-accounts','Protect your email and cloud accounts','Email & Cloud','Reduce the risk of account takeover across business email and cloud services.','Use a unique, strong password for every important account and enable multi-factor authentication wherever available.

Review recovery email addresses, phone numbers, active sessions and connected applications. Remove anything you do not recognize, after confirming it is not a legitimate business integration.

Treat unexpected password-reset messages, file-sharing invitations and payment requests with caution. Verify sensitive requests using a separate trusted communication channel.

For Microsoft 365 or Google Workspace administrators, review account sign-in alerts, user access, forwarding rules and third-party application permissions regularly.

Never send passwords, one-time codes or recovery codes to a support agent. If you believe an account is compromised, use the the official recovery process provided by the service and contact your administrator or trusted IT support.', 'published');
