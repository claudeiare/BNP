

// Constantes pour les codes d'erreur
const ERROR_CODES = {
	HELLO_BANK: [21510, 21512, 21513],
	PARTICULIERS: [21501, 21502, 21503],
	PROFESSIONNELS: [21521, 21523],
	BANQUE_PRIVEE: [21531, 21532]
};

// Messages d'erreur correspondants
const ERROR_MESSAGES = {
	HELLO_BANK: {
		title: "Identifiant Hello bank!",
		message: "Nous vous invitons à vous connecter sur le site Hello bank! pour gérer vos comptes.",
		linkText: "Continuer sur Hello bank!",
		linkUrl: "https://hellobank.fr"
	},
	PARTICULIERS: {
		title: "Identifiant mabanque.bnpparibas",
		message: "Nous vous invitons à vous connecter sur le site mabanque.bnpparibas pour gérer vos comptes.",
		linkText: "Continuer sur mabanque.bnpparibas",
		linkUrl: "https://mabanque.bnpparibas"
	},
	PROFESSIONNELS: {
		title: "Identifiant mabanquepro.bnpparibas",
		message: "Nous vous invitons à vous connecter sur le site mabanquepro.bnpparibas pour gérer vos comptes.",
		linkText: "Continuer sur mabanquepro.bnpparibas",
		linkUrl: "https://mabanquepro.bnpparibas"
	},
	BANQUE_PRIVEE: {
		title: "Identifiant mabanqueprivee.bnpparibas",
		message: "Nous vous invitons à vous connecter sur le site mabanqueprivee.bnpparibas pour gérer vos comptes.",
		linkText: "Continuer sur mabanqueprivee.bnpparibas",
		linkUrl: "https://mabanqueprivee.bnpparibas"
	}
};

const MARKET = getMarket();


function showDialog(dialog) {
	dialog.showModal();
}
function closeDialog(dialog) {
	dialog.close();
}
function getDialog(elem) {
	var dialogID = elem.getAttribute("commandfor");
	var dialog = document.getElementById(dialogID);
	return dialog;
}
function handleOpenDialog() {
	var dialog = getDialog(this);
	return showDialog(dialog);
}
function handleCloseDialog() {
	var dialog = getDialog(this);
	return closeDialog(dialog);
}
function handleClickOutsideDialog(event) {
	if (event.target.tagName !== "DIALOG") {
		return;
	}
	var rect = event.target.getBoundingClientRect();
	var clickedInDialog = rect.top <= event.clientY && event.clientY <= rect.top + rect.height && rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
	if (clickedInDialog === false) {
		event.target.close();
	}
}
function initDialog() {
	var dialogTriggers = document.querySelectorAll('button[command="show-modal"]');
	var closeBtns = document.querySelectorAll('button[command="close"]');
	dialogTriggers.forEach(trigger => {
		trigger.addEventListener("click", handleOpenDialog);
	});
	closeBtns.forEach(btn => {
		btn.addEventListener("click", handleCloseDialog);
	});

	// click outside modal
	document.addEventListener("click", handleClickOutsideDialog);
}
function getErrorMessage(errorCode) {
	var storedData = localStorage.getItem('errorMessagesi18nObject');
	var attributes = null;
	if (storedData) {
		try {
			attributes = JSON.parse(storedData);
		} catch (e) {
			console.error('Error parsing JSON from localStorage:', e);
		}
	}
	if (typeof attributes === 'object' && attributes !== null) {
		return attributes[errorCode] || attributes['app.identification.erreur.generique'];
	}
	return '';
}

function displayWrongPortalMessage(errorType) {
	const errorMessage = ERROR_MESSAGES[errorType];
	document.getElementById("wrongPortal").innerText = errorMessage.title;
	document.getElementById("wrongPortalMsg").innerText = errorMessage.message;
	document.getElementById("wrongPortalLink").innerHTML = errorMessage.linkText + document.getElementById("wrongPortalLink").innerHTML;
	document.getElementById("wrongPortalLink").href = errorMessage.linkUrl;
	showDialog(dialogWrongPortal);
	dialogWrongPortal.focus();
	dialogWrongPortal.blur();
}


function clearLocalStorageUserId() {
	localStorage.removeItem('userId' + MARKET);
	localStorage.removeItem('obfuscatedUserId' + MARKET);
}

/**
 * Récupère la valeur d'un paramètre de l'URL.
 *
 * @param {string} name - Le nom du paramètre à récupérer.
 * @param {string} [url] - L'URL à analyser. Si non fourni, utilise l'URL actuelle.
 * @returns {string|null} - La valeur du paramètre ou null si le paramètre n'est pas trouvé.
 */
function getParam(name, url) {
    if (!url) {
        url = window.location.href;
    }
    const urlParams = new URLSearchParams(new URL(url).search);
    const value = urlParams.get(name);
    return value ? decodeURIComponent(value) : null;
}

function manageError(hasErrors, errorCode, authUrl) {
		
	let myErrorCode = undefined;
			
	if (hasErrors) {
		myErrorCode = errorCode;
	} else {
		let getexErrorMessage = getParam('error_code', encodeURI(authUrl));
		if (getexErrorMessage !== null) {				
			myErrorCode = "app.identification.erreur.".concat(getexErrorMessage);
		}
	}
	
	//if one error is detected, clear stored data
	if (myErrorCode !== undefined && myErrorCode != "authenticationFailure.InvalidGridException"){
		clearLocalStorageUserId();
	}
	
	if (typeof myErrorCode === "string" && myErrorCode.startsWith("app.identification.erreur.")) {
		const parts = myErrorCode.split(".");
		const code = parseInt(parts[parts.length - 1]);
		if (!isNaN(code)) {
			if (ERROR_CODES.HELLO_BANK.includes(code)) {
				displayWrongPortalMessage("HELLO_BANK");
				return;
			} else if (ERROR_CODES.PARTICULIERS.includes(code)) {
				displayWrongPortalMessage("PARTICULIERS");
				return;
			} else if (ERROR_CODES.PROFESSIONNELS.includes(code)) {
				displayWrongPortalMessage("PROFESSIONNELS");
				return;
			} else if (ERROR_CODES.BANQUE_PRIVEE.includes(code)) {
				displayWrongPortalMessage("BANQUE_PRIVEE");
				return;
			}
		}
	}
	if (myErrorCode !== undefined) {
		const errorMessage = getErrorMessage(myErrorCode);
		if (errorMessage !== "") {
			setTimeout(() => {
			document.getElementById('userId').focus();
			showMsgError(errorMessage);
			}, 500); 
		}
	}
}

function showMsgError(errorMessage){
	const formError = document.createElement('div');
	formError.className = 'cas__error-msg';
	formError.setAttribute('role', 'alert');
	formError.id = 'formError';

	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('width', '20');
	svg.setAttribute('height', '20');
	svg.setAttribute('fill', 'none');
	svg.setAttribute('aria-hidden', 'true');

	const path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	path1.setAttribute('d', 'M10 6.786a.536.536 0 00-.536.535v3.75a.536.536 0 001.072 0v-3.75A.536.536 0 0010 6.786zm0 5.893a.536.536 0 100 1.071.536.536 0 000-1.071z');
	path1.setAttribute('fill', '#CB0D0D');

	const path2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	path2.setAttribute('fill-rule', 'evenodd');
	path2.setAttribute('clip-rule', 'evenodd');
	path2.setAttribute('d', 'M2.5 10c0-4.136 3.364-7.5 7.5-7.5s7.5 3.364 7.5 7.5-3.364 7.5-7.5 7.5-7.5-3.364-7.5-7.5zm1.071 0A6.436 6.436 0 0010 16.429 6.436 6.436 0 0016.429 10 6.436 6.436 0 0010 3.571 6.436 6.436 0 003.571 10z');
	path2.setAttribute('fill', '#CB0D0D');

	svg.appendChild(path1);
	svg.appendChild(path2);

	const errorContent = document.createElement('div');
	errorContent.className = 'cas__error-msg__content';
	errorContent.innerHTML = errorMessage;

	formError.appendChild(svg);
	formError.appendChild(errorContent);

	const casError = document.getElementById('casError');
	casError.appendChild(formError);
}

async function loadPublicKey() {

	const pem = userIdPublicKey;
	const binaryDer = Uint8Array.from(atob(pem), c => c.charCodeAt(0));

	return await crypto.subtle.importKey(
		"spki",
		binaryDer.buffer,
		{
			name: "RSA-OAEP",
			hash: "SHA-256"
		},
		false,
		["encrypt"]
	);
}

async function encryptId(userId) {
	const publicKey = await loadPublicKey();
	const encoded = new TextEncoder().encode(userId);
	const encryted = await crypto.subtle.encrypt(
		{
			name: "RSA-OAEP"
		},
		publicKey,
		encoded
	);
	return btoa(String.fromCharCode(...new Uint8Array(encryted)));
}

function obfuscateNumber(input) {
	if (typeof input !== 'string' || !/^\d+$/.test(input)) {
		return input;
	}
	if (input.length < 4) {
		return input;
	}
	const lastFourDigits = input.slice(-4);
	const maskedPart = '*'.repeat(input.length - 4);

	return maskedPart + lastFourDigits;
}

function getMarket(){
	let uiParam = getParam('ui', encodeURI(authUrl));
	var market = "";
	if (uiParam != null){
		if (uiParam.includes("part")){
			market = "Part";
		} else if (uiParam.includes("pro")){
			market = "Pro";
		} else if (uiParam.includes("bpf")){
			market = "Bpf";
		}			
	}
	return market;
}

function manageFormBehavior() {

	var form = document.getElementById("identForm");
	var inputUserId = document.getElementById("userId");
	var encryptedUsername = document.getElementById("encryptedUsername");
	var inputSaveUserId = document.getElementById("saveUserId");
	var validFirstStep = document.getElementById("validFirstStep");
	var validLastStep = document.getElementById("validLastStep");
	var step2 = document.getElementById("stepPassword");
	var clearUserIdBtn = document.getElementById("clearUserId");
	var keys = document.querySelectorAll(".cas__btn--key");
	var backspaceBtn = document.getElementById("backspaceBtn");
	var pwdCounter = document.getElementById("counter");
	var pwdIndicators = document.getElementById("pwdIndicators");
	var dialogWrongPortal = document.getElementById("dialogWrongPortal");
	var closeDialogWrongPortalBtn = dialogWrongPortal.querySelector(".dialog-close");
	var pressedKeyCount = 0;
	var storedUserId = localStorage.getItem("userId" + MARKET);
	var storedObfuscatedUserId = localStorage.getItem("obfuscatedUserId" + MARKET);
	var gridPosition = document.getElementById('gridPosition');

	// fill userId if existing in local storage, init the form with the userID & the checkbox checked
	if (storedUserId) {
		inputUserId.value = storedObfuscatedUserId;
		inputSaveUserId.checked = true;
		validFirstStep.removeAttribute("disabled");
	}
	
	function clearStoredUserId(){
		storedUserId = "";
		storedObfuscatedUserId = "";
		clearLocalStorageUserId();
	}
	
	function returnToFirstStep() {
		validFirstStep.classList.remove("hidden");
		//hide and reset step 2
		step2.classList.add("hidden");
		pressedKeyCount = 0;
		updatePwdCounter();
		toggleDisplayLastStepButton();
	}
	function handleClearUserId() {
		inputUserId.value = "";
		inputSaveUserId.checked = false;
		clearStoredUserId();
		validFirstStep.setAttribute("disabled", "");
		if(document.getElementById("formError")){
			formError.remove();
		}
		inputUserId.removeAttribute("aria-invalid");
		if (!step2.classList.contains("hidden")) {
			returnToFirstStep();
		}
	}
	function handleUserId() {
		var isValid = this.checkValidity();
		var errorMsg = "";
		if(document.getElementById("formError")){
			formError.remove();
		}
		//uncheck save checkbox
		inputSaveUserId.checked = false;
		if (isValid) {
			validFirstStep.removeAttribute("disabled");
		} else {
			validFirstStep.setAttribute("disabled", "");
			// error message if not a number or star *
			if (this.validity.patternMismatch) {
				errorMsg = "<p>Erreur : chiffres uniquement. Veuillez vérifier votre numéro client.</p>";
				inputUserId.setAttribute("aria-invalid", true);
				showMsgError(errorMsg);
			} else {
				inputUserId.removeAttribute("aria-invalid");
			}
						
		}
		toggleDisplayLastStepButton();
	}
	
	function handleSaveUserId() {
		
		if (!inputSaveUserId.checked){
			clearStoredUserId();
			var userId = inputUserId.value;
			if (userId.startsWith("***")) {
				inputUserId.value = "";
			}
		}
	}
	
	function handleShowStep2() {
		step2.classList.remove("hidden");
		step2.focus();
		this.classList.add("hidden");
	}
	function padValue(idx, maxLength) {
		return ("" + idx).length < maxLength ? padValue(("0" + idx), maxLength) : idx;
	}
	function handleKeyPress(index) {
		
		if (pressedKeyCount >= 6) {
			// stop incrementing counter
			return;
		}
		pressedKeyCount += 1;
		updatePwdCounter();
		toggleDisplayLastStepButton();
		gridPosition.value = gridPosition.value + padValue(index + 1, 2);
	}
	function handleBackspace() {
		if (pressedKeyCount <= 0 || pressedKeyCount > 6) {
			return;
		}
		pressedKeyCount -= 1;
		updatePwdCounter();
		gridPosition.value = gridPosition.value.slice(0, -2);
		toggleDisplayLastStepButton();
	}
	function updatePwdCounter() {
		pwdCounter.textContent = pressedKeyCount;
		pwdIndicators.dataset.counter = pressedKeyCount;
	}
	function toggleDisplayLastStepButton(){
		if (!step2.classList.contains("hidden")&& inputUserId.checkValidity() && pressedKeyCount == 6) {
			validLastStep.removeAttribute("disabled");
		}else{
			validLastStep.setAttribute("disabled", "");
		}
	}

	async function handleSubmit(event) {
		event.preventDefault();
		var userId = inputUserId.value;
		if (inputSaveUserId.checked) {
			if (userId.startsWith("***") && storedUserId != null) {
				encryptedUsername.value = storedUserId;
			}else{
				const encryptedId = await encryptId(userId);
				localStorage.setItem("userId" + MARKET, encryptedId);
				localStorage.setItem("obfuscatedUserId" + MARKET, obfuscateNumber(userId));
			}
		} else {
			clearStoredUserId();
		}
		form.submit();
		validLastStep.setAttribute("disabled", "");
	}
	function handleCloseDialogWrongPortal() {
		var dialog = getDialog(this);
		return closeDialog(dialog);
	}
	clearUserIdBtn.addEventListener("click", handleClearUserId);
	inputUserId.addEventListener("input", handleUserId);
	inputUserId.addEventListener("change", handleUserId);
	inputSaveUserId.addEventListener("change", handleSaveUserId);
	
	validFirstStep.addEventListener("click", handleShowStep2);
	form.addEventListener("submit", handleSubmit);
	closeDialogWrongPortalBtn.addEventListener("click", handleCloseDialogWrongPortal);
	backspaceBtn.addEventListener("click", handleBackspace);
	keys.forEach((key, index) => {
		key.addEventListener("click", () => handleKeyPress(index));
	});
}

document.addEventListener("DOMContentLoaded", () => {
	initDialog();
	manageFormBehavior();
});


