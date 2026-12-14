import { createRoot } from 'react-dom/client';
import Glitch from './glitchedBg/Glitch.jsx';
import WarpText from './warpText/WarpText.jsx';

const titre = document.getElementById('warp-404');

if (titre) {
    createRoot(titre).render(
        <>
            <Glitch
                glitchColors={['#47704c', '#6d995e', '#97b981']}
                baseColor="#678762"
                baseOpacity={0.24}
                interactive={false}
                clickEffect="none"
            />
            <WarpText text="ERROR 404" style={{ height: '320px' }} />
        </>
    );
}
