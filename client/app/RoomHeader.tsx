import Image from "next/image";

// Desktop shows the name and "Room:" label; compact shows the logo and room id only.
const RoomHeader = ({ roomId }: { roomId: string }) => (
	<header className="flex min-w-0 shrink-0 items-center gap-3 border-b border-outline-variant bg-surface-container-low px-3 py-2">
		<Image src="/2_192.png" alt="Pocket2s" unoptimized width={32} height={32} className="size-8 shrink-0 max-sm:size-7" />
		<span className="font-display text-2xl max-sm:hidden">Pocket2s</span>
		<span className="h-6 w-px shrink-0 bg-outline-variant max-sm:hidden" />
		<span className="shrink-0 max-sm:hidden">Room:</span>
		<span className="min-w-0 truncate font-mono text-primary">{roomId}</span>
	</header>
);

export default RoomHeader;
