"use client";

export type InstallPromptEvent = Event & {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type InstallPromptWindow = Window & {
	__mc2gInstallPrompt?: InstallPromptEvent | null;
	__mc2gInstallPromptListeners?: Set<(event: InstallPromptEvent | null) => void>;
	__mc2gInstallPromptListenerAttached?: boolean;
};

function promptWindow(): InstallPromptWindow | null {
	return typeof window === "undefined" ? null : window as InstallPromptWindow;
}

function attachPromptListener() {
	const currentWindow = promptWindow();
	if (!currentWindow || currentWindow.__mc2gInstallPromptListenerAttached) return;

	currentWindow.__mc2gInstallPromptListenerAttached = true;
	currentWindow.__mc2gInstallPromptListeners ||= new Set();
	currentWindow.addEventListener("beforeinstallprompt", (event: Event) => {
		event.preventDefault();
		const installEvent = event as InstallPromptEvent;
		currentWindow.__mc2gInstallPrompt = installEvent;
		currentWindow.__mc2gInstallPromptListeners?.forEach((listener) => listener(installEvent));
	});
	currentWindow.addEventListener("appinstalled", () => {
		currentWindow.__mc2gInstallPrompt = null;
		currentWindow.__mc2gInstallPromptListeners?.forEach((listener) => listener(null));
	});
}

// Register at module evaluation, before React effects, to avoid missing
// beforeinstallprompt on fast-loading devices.
attachPromptListener();

export function getInstallPrompt(): InstallPromptEvent | null {
	attachPromptListener();
	return promptWindow()?.__mc2gInstallPrompt || null;
}

export function subscribeToInstallPrompt(listener: (event: InstallPromptEvent | null) => void) {
	attachPromptListener();
	const currentWindow = promptWindow();
	if (!currentWindow) return () => undefined;

	currentWindow.__mc2gInstallPromptListeners?.add(listener);
	listener(currentWindow.__mc2gInstallPrompt || null);
	return () => currentWindow.__mc2gInstallPromptListeners?.delete(listener);
}
