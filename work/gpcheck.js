let gp=readGP(Uint8Array.from(atob('GP_DATA'),c=>c.charCodeAt(0)),'test.gp');return [gp.score.tuning,gp.score.events.length,gp.score.duration,$('media').src,sources.get(scoreSource)?.size]
