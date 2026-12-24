import { createRoot } from 'react-dom/client';
import CircularCarousel from './CircularCarousel';

const container = document.querySelector('.skills-carousel');
const items = Array.from(container.querySelectorAll('article'), (article, index) => {
    const title = article.querySelector('h3').textContent;
    const skills = Array.from(article.querySelectorAll('li'), skill => skill.textContent);

    return {
        title,
        description: [title, ...skills].join(', '),
        content: (
            <article className="skill-card">
                <h3><span>{String(index + 1).padStart(2, '0')} / </span>{title}</h3>
                <ul>
                    {skills.map((name, i) => <li key={i}>{name}</li>)}
                </ul>
            </article>
        )
    };
});

if (items.length > 1) {
    const root = createRoot(container);
    const tablet = window.matchMedia('(768px <= width < 1200px)');
    const wide = window.matchMedia('(width >= 768px)');
    const renderCarousel = () => {
        const compact = tablet.matches;
        const desktop = wide.matches && !compact;
        const repetitions = desktop ? 4 : compact ? 3 : 1;
        const width = wide.matches
            ? Math.min(compact ? 380 : 600, Math.round(container.clientWidth * (desktop ? 0.33 : 0.41)))
            : Math.min(840, Math.max(320, Math.round(container.clientWidth * 0.86)));

        root.render(
            <CircularCarousel
                items={items}
                repetitions={repetitions}
                intro="none"
                speed={0}
                autoplay="off"
                gap={wide.matches ? 24 : width * 0.75}
                curve={0}
                perspective={width * (wide.matches ? 3.5 : 2)}
                pauseOnHover={false}
                snap={true}
                stretch={0}
                parallax={0}
                tilt={0}
                momentum={0}
                cardWidth={width}
                aspectRatio={width / (compact ? 250 : 320)}
                style={{ height: compact ? 300 : Math.min(410, 350 + (width - 320) / 4) }}
            />
        );
    };

    const observer = new ResizeObserver(renderCarousel);
    tablet.addEventListener('change', renderCarousel);
    observer.observe(container);
}
