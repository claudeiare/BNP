var PUBLICATION_DOMAIN = "https://canalnet-part-inte1-s4.dev.echonet";
var LINK_DOMAIN = "https://canalnet-part-inte1-s4.dev.echonet";

var clientType;

function loadPublications(publicationDomain, authUrl){
	setPublicationDomain(publicationDomain);
	setLinkDomainFromRedirectUri(authUrl);
	determineClientType();	
	chargerZonesPubliables();
	setLienNumClientMDP();
	i18nIdentification();
}

function setPublicationDomain(publicationDomain) {	
	PUBLICATION_DOMAIN = publicationDomain;	
}

function obtenirParametre(url, paramName) {
    const regex = new RegExp(`[?&]${paramName}=([^&#]*)`);
    const results = regex.exec(url);
    return results ? decodeURIComponent(results[1]) : null;
}

function getDomain(href) {
    try {
        const url = new URL(href);
        return url.hostname;
    } catch (e) {
        console.error("Invalid URL:", href);
        return null;
    }
}

function setLinkDomainFromRedirectUri(authUrl) {
    
    const redirectUri = getParam('redirect_uri', encodeURI(authUrl));
    if (!redirectUri) {
        console.error("Redirect URI not found");
        return;
    }
    const newDomain = getDomain(redirectUri);
 	LINK_DOMAIN = "https://" + newDomain;
}

function setLienNumClientMDP() {
	let rit = "";
	let mdp = "";
	switch (clientType) {
		case 'part':
			rit = "/fr/banque-contacts/rit";
			mdp = "/fr/banque-contacts/recuperer-code-secret";
			break;
		case 'bpf':
			rit = "/fr/banque-contact/rit";
			mdp = "/fr/banque-contact/recuperer-code-secret";
			break;
		case 'pro':
			rit = "/fr/banque-contacts-pro/rit";
			mdp = "/fr/banque-contacts-pro/recuperer-code-secret";
			break;
	}

	$("#recupNumClient").attr("href", LINK_DOMAIN + rit);
	$("#recupClientMDP").attr("href", LINK_DOMAIN + mdp);
}

/**
 * Determine client type
 */
function determineClientType() {
	clientType = $("meta[name='siteid']").attr("content");  
}

function chargerZonesPubliables() {
	
	let market = "mabanque";
	switch (clientType) {
		case 'part':
			market = "mabanque";
			break;
		case 'bpf':
			market = "mabanqueprivee";
			break;
		case 'pro':
			market = "mabanquepro";
			break;
	}
	
	chargerZonePubliable(".cas__header-container","/content/experience-fragments/" + market + "/fr/identification/master/jcr:content/root/responsivegrid/header");
	chargerZonePubliable(".cas__aside-container","/content/experience-fragments/" + market + "/fr/identification/master/jcr:content/root/responsivegrid/aside");
	chargerZonePubliable("._comp_aem_security-alert","/content/experience-fragments/" + market + "/fr/identification/master/jcr:content/root/responsivegrid/alert");
	chargerZonePubliable("._comp_aem_service-message","/content/experience-fragments/" + market + "/fr/identification/master/jcr:content/root/responsivegrid/service-message");
}
	
function chargerZonePubliable (componentSelector, publicationURI) {
	var zonePubliableComponent = $(componentSelector);		
	var publicationURL = PUBLICATION_DOMAIN + publicationURI;
		
	return $.ajax({
		type:"GET",
		url: publicationURL,
		csrf: false,
		crossDomain : true,
		contentType: 'html',
		success: function(data,textstatus,xhr){
			//gestion des redirection vers pages 404						
			if ( data.indexOf('id="content_indisponible"') > -1 ){
				console.log('zone publiable ' + publicationURL + ' non trouvee');
			}else{
				zonePubliableComponent.append(data);
			}
		}   
	}).fail(function( jqXHR, textStatus, errorThrown ) {
		throw new Error("Erreur de chargement zone publiable " + textStatus + " " + errorThrown + " for  " + publicationURL);
	});
	
}

function i18nIdentification() {
	
	var messagesURL = PUBLICATION_DOMAIN + "/rsc/contrib/identification/src/zonespubliables/mabanque-" + clientType + "/fr/identification-fr-" + clientType + "-" + "CAS.json";
	
	return $.ajax({
		type:"GET",
		url: messagesURL,
		csrf: false,
		crossDomain : true,
		contentType: 'json',
		success: function(data,textstatus,xhr){		
			localStorage.setItem('errorMessagesi18nObject', JSON.stringify(data));			
		}   
	}).fail(function( jqXHR, textStatus, errorThrown ) {
		throw new Error("Erreur de chargement zone publiable " + textStatus + " " + errorThrown + " for  " + messagesURL);
	});
}