-- HarryPhantom: additional published IT guides
-- Safe to run more than once. Existing slugs are left unchanged.

INSERT OR IGNORE INTO guides
(slug, title, category, excerpt, content, status)
VALUES
(
  'speed-up-a-slow-windows-pc',
  'How to speed up a slow Windows PC',
  'Windows',
  'Practical checks for a Windows computer that feels slow or takes too long to start.',
  'Start by restarting the computer and checking whether the slowdown affects every app or only one. Open Task Manager with Ctrl+Shift+Esc and review CPU, memory and disk usage. Sort by each column to identify an app using unusually high resources. Close only apps you recognize and do not end unfamiliar system processes.\n\nDisable unnecessary startup apps from Task Manager. Keep Windows and trusted apps updated. Check available storage in Settings under System and Storage, and remove only files you know you no longer need. Avoid third-party driver updater and registry cleaner tools.\n\nIf the computer became slow after a recent change, note the update or app involved. Persistent high disk or memory use may indicate a hardware limit, failing drive or background task that needs further diagnosis.',
  'published'
),
(
  'troubleshoot-windows-update-errors',
  'How to troubleshoot Windows Update errors',
  'Windows',
  'A safe sequence for investigating Windows updates that fail or remain pending.',
  'Restart the computer and check that the date, time and internet connection are correct. Make sure the system drive has enough free space for the update. Disconnect nonessential external storage devices and try Windows Update again from Settings.\n\nRun the built-in Windows Update troubleshooter if it is available in your Windows version. Record the exact error code and the update name before trying advanced repairs. Do not download update files from unofficial websites or disable security protection to force an installation.\n\nIf the update repeatedly fails, check whether the device is managed by an employer or school. Managed devices may use update policies that require administrator support. Back up important files before major repair steps.',
  'published'
),
(
  'free-up-storage-safely-on-windows',
  'How to free up storage safely on Windows',
  'Windows',
  'Find large files and reclaim disk space without deleting important system data.',
  'Open Settings, choose System, then Storage to review how disk space is being used. Temporary files can often be reviewed and removed from this screen. Read each category before selecting it, and avoid deleting Downloads unless you have checked the contents.\n\nUninstall apps you recognize and no longer use through Settings. Move personal photos and videos to a trusted backup location only after confirming the files copied correctly. Empty the Recycle Bin after reviewing it.\n\nDo not manually delete folders inside Windows, Program Files or unfamiliar AppData locations. Avoid random cleanup utilities. If the drive is nearly full again after cleanup, identify which folder or application is growing before removing more data.',
  'published'
),
(
  'create-a-windows-backup-plan',
  'Create a simple Windows backup plan',
  'Windows',
  'Protect important documents with a backup routine that can be tested and restored.',
  'List the files that would be difficult or impossible to replace, such as work documents, photos and project files. Choose a backup destination that is separate from the computer, such as an external drive or a reputable cloud backup service.\n\nUse Windows backup features or a trusted backup application and schedule backups regularly. For important business data, follow the organization backup policy and keep a separate protected copy where possible. Do not treat file synchronization as the only backup because accidental deletion or unwanted changes may sync too.\n\nPeriodically restore a sample file to a separate folder to confirm that the backup works. Keep backup devices and recovery codes secure. Record when the last successful backup completed.',
  'published'
),
(
  'check-mac-storage-and-free-space',
  'How to check storage on a Mac',
  'macOS',
  'Review storage usage and free space without removing important macOS files.',
  'Open the Apple menu, choose System Settings, then General and Storage. Wait for the storage categories to finish calculating. Review large documents, applications and media before deciding what can be removed. Menu names may vary slightly by macOS version.\n\nUninstall applications using their supported uninstall method. Move personal files to a trusted external drive only after checking that the copy opens correctly. Review the Downloads folder and empty Trash only after checking its contents.\n\nDo not delete unfamiliar Library or System folders. Keep a current backup before making large changes. If storage keeps filling unexpectedly, identify the growing category or application and investigate that cause.',
  'published'
),
(
  'improve-mac-battery-life',
  'Ways to improve Mac battery life',
  'macOS',
  'Check battery usage and settings when a MacBook battery drains faster than expected.',
  'Open System Settings and review Battery settings and battery usage information. Lower screen brightness to a comfortable level and disconnect accessories that are not needed. Close apps that are using unusually high energy after saving your work.\n\nKeep macOS and trusted applications updated. Check Activity Monitor if one process appears to use a large amount of energy or CPU. Restart the Mac if the issue began suddenly. Battery health and available settings vary by Mac model and macOS version.\n\nIf the battery swells, becomes unusually hot or shows physical damage, stop using the device and arrange professional service. Do not attempt to open or puncture a battery.',
  'published'
),
(
  'secure-a-mac-with-filevault',
  'How to protect files on a Mac with FileVault',
  'macOS',
  'Understand FileVault disk encryption and prepare recovery information before enabling it.',
  'FileVault encrypts the data on a supported Mac startup disk. Open System Settings, choose Privacy & Security, then review the FileVault option. The exact menu wording can vary by macOS version and device management policy.\n\nBefore enabling encryption, make a current backup and confirm that you can access the Apple Account or recovery method associated with the Mac. Follow the on-screen instructions and store any recovery key in a secure location separate from the computer. Never share a recovery key in chat or email.\n\nOn a company-managed Mac, check with the IT administrator first because the organization may manage encryption and recovery centrally. Confirm that encryption is enabled after setup.',
  'published'
),
(
  'fix-wifi-connected-no-internet',
  'Fix Wi-Fi connected but no internet access',
  'Networking',
  'Separate a Wi-Fi connection problem from a router, DNS or internet provider issue.',
  'Check whether other devices on the same Wi-Fi network can access the internet. If every device is affected, restart the modem and router using the normal power procedure and wait for them to reconnect. Check for an outage with the internet provider.\n\nIf only one device is affected, turn Wi-Fi off and on, reconnect to the correct network and restart the device. Check whether a VPN or proxy is enabled and whether the problem changes when it is disconnected, following your organization policy.\n\nDo not factory reset the router as an initial step. Record any error message and whether wired connections work. If the issue continues, share these observations with the network administrator or provider.',
  'published'
),
(
  'choose-a-safe-wifi-password',
  'How to choose a secure Wi-Fi password',
  'Networking',
  'Improve home or small office Wi-Fi security with stronger credentials and safer router settings.',
  'Use a long, unique Wi-Fi password that is not reused for email or other accounts. Prefer WPA3 Personal when all devices support it, or WPA2-AES where compatibility requires it. Avoid obsolete security modes such as WEP.\n\nChange default router administrator credentials and install firmware updates from the router manufacturer or internet provider. Use a separate guest network for visitors and untrusted smart devices when the router supports it. Disable features you do not use, such as remote administration from the internet.\n\nKeep the router in a physically secure location and store configuration details safely. Do not share the main network password in public posts or with people who do not need access.',
  'published'
),
(
  'understand-dns-and-when-to-change-it',
  'What DNS does and when to troubleshoot it',
  'Networking',
  'Learn how DNS helps devices find websites and how to recognize a possible DNS issue.',
  'DNS translates a website name into the network address needed to reach its service. If a website fails by name but other internet services work, DNS may be one possible cause. The issue could also be browser, firewall, device or provider related.\n\nFirst test more than one website and more than one device. Restart the affected device and router if appropriate. On a managed work device, do not change DNS settings without checking the organization policy.\n\nIf you administer the network, document the current DNS configuration before making changes. Use a reputable DNS provider and understand any filtering or security policies before switching. Never enter random DNS addresses from an untrusted forum.',
  'published'
),
(
  'recognize-and-report-phishing-emails',
  'How to recognize and report phishing emails',
  'Security & Privacy',
  'Spot common warning signs in suspicious messages before opening links or attachments.',
  'Be cautious when a message creates urgency, asks for passwords or verification codes, requests an unexpected payment, or tells you to open an unfamiliar attachment. Check the full sender address and inspect links without opening them. A familiar display name does not prove that a message is genuine.\n\nDo not reply with sensitive information or forward suspicious files to colleagues. Use the report phishing option in your email service or follow your organization reporting process. Verify payment changes and sensitive requests through a separate trusted channel.\n\nIf you entered a password on a suspicious page, change it using the official website from a trusted device, enable multi-factor authentication and contact your IT administrator. Report the incident promptly.',
  'published'
),
(
  'set-up-multi-factor-authentication',
  'Set up multi-factor authentication on important accounts',
  'Security & Privacy',
  'Add a second sign-in factor to reduce the risk of password-only account access.',
  'Start with your primary email account, because it can often be used to reset other passwords. Open the official security settings for the service and choose its multi-factor authentication option. Follow the setup instructions and prefer an authenticator app or security key when supported.\n\nSave recovery codes in a secure password manager or another protected location. Never share one-time codes or approve a sign-in request that you did not initiate. Add a backup method where the provider supports it, and keep recovery details current.\n\nFor a work account, follow company policy and contact the administrator if enrollment is blocked. Review active sessions after setup and sign out devices you do not recognize.',
  'published'
),
(
  'what-to-do-after-a-ransomware-warning',
  'What to do if you suspect a ransomware infection',
  'Security & Privacy',
  'Immediate containment and reporting steps that avoid making a suspected incident worse.',
  'If a device displays a ransom message or files suddenly become inaccessible, disconnect it from Wi-Fi and wired networks to limit possible spread. Do not delete files, run random cleanup tools or connect backup drives. Do not pay or contact the attacker based on a pop-up message.\n\nNotify your IT or security team immediately. Record the warning text, affected device and approximate time, but do not share sensitive business data publicly. Preserve the device for investigation if your organization requests it.\n\nUse clean, known-good devices to change credentials only with guidance from the security team. Restore data from verified backups after the environment has been assessed and secured. For a personal device, seek trusted professional incident response support.',
  'published'
),
(
  'review-account-sign-in-sessions',
  'Review active sign-in sessions and connected apps',
  'Security & Privacy',
  'Find unfamiliar sessions and third-party app access on important online accounts.',
  'Open the official security page for your email, cloud or social account. Review recent sign-in activity, active sessions, devices and connected applications. Look for unfamiliar locations, devices or permissions, while remembering that location estimates can be imprecise.\n\nIf a session or app is clearly unfamiliar, use the provider controls to sign it out or revoke access. Change the account password from the official site and enable multi-factor authentication if you suspect unauthorized access. Check recovery email addresses and phone numbers too.\n\nFor company accounts, consult the administrator before removing business integrations. Keep a note of the date and action taken so the event can be reviewed if needed.',
  'published'
),
(
  'fix-email-not-sending-or-receiving',
  'Troubleshoot email that is not sending or receiving',
  'Email & Cloud',
  'Check connectivity, mailbox capacity, service status and common delivery problems.',
  'Confirm that the internet connection works and check the email service status page for an outage. Try the official webmail interface to determine whether the issue is limited to one mail app or device. Review the Outbox, spam folder, deleted items and mailbox storage.\n\nCheck for bounce messages and note the exact error text. Confirm the recipient address is correct and that attachments meet the service size limits. Do not repeatedly resend sensitive messages if delivery status is unclear.\n\nIf this is a work account, ask the administrator to review mail flow, account status, forwarding rules and security alerts. Never share your password or multi-factor authentication code with someone offering unsolicited support.',
  'published'
),
(
  'share-cloud-files-securely',
  'Share cloud files securely',
  'Email & Cloud',
  'Choose safer sharing permissions for business files in cloud storage.',
  'Before sharing a file, confirm that the recipients need access and that the file contains no unrelated confidential information. Prefer sharing with named people rather than creating a public link. Grant view access when editing is not required.\n\nSet an expiry date or password for links when the service and organization policy support those controls. Avoid posting sensitive links in public channels. Review existing access periodically and remove permissions when work is complete.\n\nFor company data, follow retention, classification and external sharing rules. If a link was shared with the wrong person, revoke it promptly and notify the data owner or administrator. Remember that a recipient may have downloaded a copy before access was removed.',
  'published'
),
(
  'troubleshoot-outlook-sync-problems',
  'Troubleshoot Microsoft Outlook sync problems',
  'Microsoft 365',
  'Investigate Outlook messages that are delayed, missing or stuck in the Outbox.',
  'Check whether Outlook works in the official Microsoft 365 web app. If webmail works but the desktop app does not, the issue may be local to Outlook or the device. Check the Outbox, connection status and mailbox storage. Restart Outlook and the computer after saving work.\n\nInstall supported Office updates and check whether Outlook is working offline. Review any error message before changing account settings. Do not remove an account profile or local data file unless you understand the impact and have confirmed that server data is available.\n\nFor a managed work account, contact the Microsoft 365 administrator if multiple users are affected or authentication keeps failing. Provide the Outlook version, device type and exact error text.',
  'published'
),
(
  'secure-microsoft-365-user-accounts',
  'Microsoft 365 account security checklist for small businesses',
  'Microsoft 365',
  'Review sign-in protection, administrator roles and recovery options in a Microsoft 365 tenant.',
  'Require multi-factor authentication for users and especially for administrator accounts. Use separate administrator accounts for privileged tasks and assign only the roles required for each job. Review sign-in alerts, risky activity and active sessions through the available admin security tools.\n\nRemove accounts for people who have left the organization using the approved offboarding process. Review forwarding rules, mailbox delegates, app permissions and external sharing settings. Keep emergency access procedures documented and protected.\n\nEnable audit and security features that are available in your subscription. Test recovery procedures and maintain a current list of administrators. Do not disable security defaults or conditional access controls without understanding the consequences and having an approved alternative.',
  'published'
),
(
  'organize-google-drive-for-a-team',
  'Organize Google Drive for a small business team',
  'Google Workspace',
  'Create a clearer shared-drive structure and reduce accidental file access.',
  'Agree on a simple folder structure based on teams, projects or business functions. Use shared drives for organization-owned work where the subscription and policies support them, rather than leaving critical files in one employee personal drive.\n\nAssign access by role or group where practical. Give editor access only to people who need to change files, and use viewer or commenter access for others. Avoid broad link sharing for confidential material.\n\nReview membership when staff roles change and remove access that is no longer needed. Document file naming conventions and ownership expectations. Before moving large amounts of data, test the structure with a small group and confirm that permissions behave as expected.',
  'published'
),
(
  'secure-google-workspace-admin-access',
  'Secure Google Workspace administrator access',
  'Google Workspace',
  'Basic steps for protecting admin accounts and reviewing access in Google Workspace.',
  'Protect every administrator account with multi-factor authentication and strong unique passwords. Keep the number of super administrators small and use delegated roles for routine tasks where possible. Avoid using an admin account for everyday browsing and email.\n\nReview user accounts, administrator roles, recovery options, sign-in alerts and connected third-party applications regularly. Remove access when staff leave, following a documented offboarding process. Check forwarding settings and external sharing controls for unusual changes.\n\nKeep at least one secure recovery path and document who is authorized to make emergency changes. Review Google security guidance and your organization policy before changing advanced controls. Never share administrator credentials or recovery codes.',
  'published'
),
(
  'prepare-for-a-remote-it-support-session',
  'How to prepare for a remote IT support session',
  'General IT',
  'Help a support technician resolve an issue faster while keeping your device and data secure.',
  'Write down what is not working, when the issue began and whether anything changed beforehand. Note the exact error message and the steps that reproduce the problem. Save your work and close private documents that are not relevant to the support request.\n\nUse a remote support tool only when you have contacted a provider through a trusted channel and understand who is connecting. Confirm the technician identity and the purpose of the session. Never accept an unexpected remote access request from a caller or message.\n\nStay present during the session, do not reveal passwords or one-time codes, and watch what actions are performed. End the session when support is complete and remove temporary access if it is no longer needed. Ask for a summary of changes made.',
  'published'
),
(
  'create-a-basic-it-inventory',
  'Create a basic IT inventory for a small business',
  'General IT',
  'Track computers, software, owners and warranty details to make support more efficient.',
  'Start with a secure inventory containing device name, manufacturer, model, serial number, assigned user, operating system, purchase date and warranty end date. Record business-critical software and license ownership without storing passwords or secret keys in the inventory.\n\nInclude network equipment, printers, monitors and other managed assets where relevant. Assign an owner responsible for keeping each record accurate. Restrict access because serial numbers, device assignments and network details can be sensitive business information.\n\nUpdate the inventory when devices are purchased, reassigned, repaired or retired. Use the list to plan operating system upgrades, warranty renewals and replacement budgets. Securely erase storage before disposing of or donating equipment.',
  'published'
),
(
  'plan-safe-software-installations',
  'How to install software safely',
  'General IT',
  'Reduce risk when downloading, installing and updating desktop applications.',
  'Download software from the developer official website or a trusted app store. Confirm the product name and publisher before running an installer. Avoid download buttons on unfamiliar sites, bundled installers and cracked software.\n\nReview requested permissions and optional components during setup. Do not disable antivirus protection just because an installer asks you to. If a work device is managed, use the company software catalog or ask IT before installing new applications.\n\nKeep applications updated through their built-in update mechanism or official vendor channel. Remove software that is no longer supported or needed. If an installer behaves unexpectedly, stop the setup and contact trusted support before entering credentials.',
  'published'
);