const toCents = (value) => Math.round(Number(value) * 100);

function openGame(room, player) {
	window.location.assign(`${config.appUrl}/${room}/${player}`);
}

document.getElementById("join-form").addEventListener("submit", (e) => {
	e.preventDefault();
	const { room, player } = e.target.elements;
	openGame(room.value, player.value);
});

document.getElementById("create-form").addEventListener("submit", async (e) => {
	e.preventDefault();
	const { room, player, buyIn, bigBlind, smallBlind, ante } = e.target.elements;
	const error = document.getElementById("create-error");
	const failed = "Sorry, something went wrong creating your room. Please try again.";
	error.textContent = "";
	try {
		const resp = await fetch(`${config.apiUrl}/room/create/${room.value}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			referrerPolicy: "origin",
			body: JSON.stringify({
				BuyIn: toCents(buyIn.value),
				BigBlind: toCents(bigBlind.value),
				SmallBlind: toCents(smallBlind.value),
				Ante: toCents(ante.value)
			})
		});
		if (resp.ok) {
			openGame(room.value, player.value);
		} else {
			error.textContent = resp.status === 409 ? "Sorry, that room name is taken!" : failed;
		}
	} catch (err) {
		console.log("Error creating room:", err);
		error.textContent = failed;
	}
});
