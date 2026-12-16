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
    const observer = new ResizeObserver(([entry]) => {
        const width = Math.min(840, Math.max(320, Math.round(entry.contentRect.width * 0.86)));

        root.render(
            <CircularCarousel
                items={items}
                intro="none"
                speed={0}
                autoplay="off"
                gap={width * 0.75}
                curve={0}
                perspective={width * 2}
                pauseOnHover={false}
                snap={true}
                stretch={0}
                parallax={0}
                tilt={0}
                momentum={0}
                cardWidth={width}
                aspectRatio={width / 320}
                style={{ height: Math.min(410, 350 + (width - 320) / 4) }}
            />
        );
    });

    observer.observe(container);
}
