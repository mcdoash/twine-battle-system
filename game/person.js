//Class and functions for player/ally characters
window.p = {
    Person: class {
        name;
        class;
        stats;

        constructor(n, c, s) {
            this.name = n;
            this.class = c;
            this.stats = p.validStats(s);
        }
    },

    //ensure stats are within valid range
    validStats(stats) {
        Object.keys(stats).forEach(s => {
            if(s < 0) s = 0;
            if(s > 100) s = 100;
        });
        return stats;
    },
    //return a list of all stats
    printStats: function(p) {
        return `<b>HP:</b> ${p.stats.hp}<br/>
                <b>SP:</b> ${p.stats.sp}<br/>
                <b>DEF:</b> ${p.stats.def}<br/>
                <b>STR:</b> ${p.stats.str}<br/>
                <b>DEX:</b> ${p.stats.dex}<br/>
                <b>MAG:</b> ${p.stats.mag}<br/>`;
    }
} 
