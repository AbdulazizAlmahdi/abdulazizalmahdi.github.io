    // Render the wallpaper once. Each band folds around a luminous edge.
    const wall = document.querySelector('#wallpaper');
    wall.width=1920;
    wall.height=1200;
    const brush=wall.getContext('2d');
    const bitmap=brush.createImageData(wall.width,wall.height);
    const bands=[
        [.51,.33,4.7,-2.8, .22, 12,54,157],
        [.47,.32,4.7,-2.9, .15, 7,89,230],
        [.61,.34,5,-2.7, .17, 26,39,168],
        [.68,.23,6,-3.2, .20, 37,36,148],
        [.73,.22,5,-1.1, .18, 0,103,172],
        [.75,.22,5,-1.1, .12, 0,55,128]
    ];
    for(let x=0;x<wall.width;x++){
        const u=x/wall.width;
        const edges=bands.map(([base,amp,f,phase])=>base+amp*Math.sin(u*f+phase));
        for(let y=0;y<wall.height;y++){
            const v=y/wall.height,i=(y*wall.width+x)*4;
            const grain=Math.random()*3;
            let r=4+grain,g=10+grain,b=26+grain+21*u;
            for(let j=0;j<bands.length;j++){
                const d=v-edges[j], band=bands[j];
                const t=d/band[4];
                if(t< -1.8 || t>2) continue;
                const lum=(d<0?.55*Math.exp(3*t):Math.exp(-3*t))+.33*Math.exp(-Math.abs(d)*310);
                const a=d<0?1:.25+.75*(1-Math.exp(-t*2));
                r=r*a+lum*band[5];g=g*a+lum*band[6];b=b*a+lum*band[7];
            }
            bitmap.data[i]=r;bitmap.data[i+1]=g;bitmap.data[i+2]=b;bitmap.data[i+3]=255;
        }
    }
    brush.putImageData(bitmap,0,0);
