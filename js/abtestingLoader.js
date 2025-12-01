(function() {
    class ABTESTING {
        constructor() {
            if (this.canLoad()) {
               this.init();
            }
        }
        init() {
            this.local = true;

            fetch("/content/dam/mabanque/rsc/contrib/script/abtesting/files.json")
                .then((response) => response.json())
                .then((data) => this.getFileName(data))
                .then((fileName) => {
                    if (fileName) {
                        if (localStorage.abtestingTest) {
                            this.local = false;
                        }

                        this.url = (this.local ? "/rsc/contrib/script/abtesting/try/" : "https://try.abtasty.com/") + fileName;
                        this.addScript(this.url, this.local ? 0.5 * 60 * 60 * 1000 : 0);
                    }
                });

        }
        getFileName(data) {
            var config = data[this.env()], fileName;
            if (config) {
                var fileConfig = config[GlobalSite.clientUtils.isSecure() ? 'client' : 'prospect'];
                if (fileConfig) {
                    fileName = fileConfig.file;
                    this.local = fileConfig.local;
                }
            }
            return fileName;
        }
        env() {
            switch (true) {
                case GlobalSite.clientUtils.isBpf && GlobalSite.clientUtils.isBpf():
                    return "bpf";
                case GlobalSite.clientUtils.isPart && GlobalSite.clientUtils.isPro():
                    return "pro";
                case GlobalSite.clientUtils.isHb && GlobalSite.clientUtils.isHb():
                    return "hb";
                case GlobalSite.clientUtils.isHbPro && GlobalSite.clientUtils.isHbPro():
                    return "hbpro";
                default:
                    return "part";
            }
        }
        addScript(src, mod, dataDomain, onload) {
            if (mod) {
                var d = new Date();
                var t = d - (d % mod); src += "?" + t;
            }
            var s = document.createElement('script');
            s.setAttribute('src', src);
            onload ? s.setAttribute('onload', onload) : null;
            dataDomain ? s.setAttribute('data-domain-script', dataDomain) : null;
            document.head.appendChild(s);
        }
        alreadyLoad = () => document.querySelectorAll("script[src*='/abtesting/try'], script[src*='try.abtasty.com']").length > 0
        canLoad = () => bnpp.gestioncookies.audience() && !this.alreadyLoad()
    }

    GlobalSite.WaitAsync.SimpleWaitAsync({
        predicat: () => window.bnpp && window.bnpp.gestioncookies
    }).then(() => window.bnpp.abtesting = new ABTESTING());
})();