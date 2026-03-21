// src/components/Logo.tsx

// import { GiStoneBridge } from "react-icons/gi";
import {FaTypo3} from 'react-icons/fa';
import {Link} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {gsap} from "gsap";
import {useEffect, useRef} from "react";

const Logo = ({
                  color = "currentColor",
                  size = 40,
                  textColor = "text-sky-500",
              }) => {
    const {t} = useTranslation();

    const logoRef = useRef<HTMLAnchorElement>(null);
    const cultureRef = useRef<HTMLSpanElement>(null);
    const bridgeRef = useRef<HTMLSpanElement>(null);
    const iconRef = useRef<HTMLSpanElement>(null);

    const idleTlRef = useRef<gsap.core.Timeline>(null);
    const hoverTlRef = useRef<gsap.core.Timeline>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const culture = cultureRef.current;
            const bridge = bridgeRef.current;
            const icon = iconRef.current;

            if (!culture || !bridge || !icon) return;

            gsap.set(culture, {opacity: 0, x: -40});
            gsap.set(bridge, {opacity: 0, x: 40});
            gsap.set(icon, {opacity: 0, scale: 0, rotation: -10});

            const enterTl = gsap.timeline({
                defaults: {ease: "power3.out"},
            });

            enterTl
                .to(icon, {
                    opacity: 1,
                    scale: 1,
                    rotation: 0,
                    duration: 1,
                    ease: "elastic.out(1,0.5)",
                })
                .to(
                    culture,
                    {
                        opacity: 1,
                        x: 0,
                        duration: 0.7,
                        ease: "back.out(1.7)",
                    },
                    "-=0.6"
                )
                .to(
                    bridge,
                    {
                        opacity: 1,
                        x: 0,
                        duration: 0.7,
                        ease: "back.out(1.7)",
                    },
                    "-=0.6"
                )
                .to([culture, bridge], {
                    y: -6,
                    duration: 0.25,
                    stagger: 0.08,
                })
                .to([culture, bridge], {
                    y: 0,
                    duration: 0.25,
                    ease: "bounce.out",
                });

            idleTlRef.current = gsap.timeline({
                repeat: -1,
                yoyo: true,
                delay: 0.5,
            });

            idleTlRef.current
                .to([culture, bridge], {
                    y: 4,
                    duration: 1.6,
                    ease: "sine.inOut",
                })
                .to(
                    icon,
                    {
                        rotation: 4,
                        duration: 2,
                        ease: "sine.inOut",
                        transformOrigin: "center center",
                    },
                    0
                );

            hoverTlRef.current = gsap
                .timeline({paused: true})
                .to(icon, {
                    scale: 1.15,
                    duration: 0.25,
                    ease: "power2.out",
                })
                .to(
                    [culture, bridge],
                    {
                        y: -4,
                        duration: 0.25,
                    },
                    0
                );
        }, logoRef);

        return () => ctx.revert();
    }, []);

    return (
        <Link
            ref={logoRef}
            to="/"
            className="flex gap-2 items-center justify-center text-xl font-semibold"
        >
      <span ref={cultureRef} className={"culture " + textColor}>
        {t("auth.culture", { defaultValue: 'left' })}
      </span>

            <span ref={iconRef}>
        <FaTypo3 size={size} fill={color}/>
      </span>

            <span ref={bridgeRef} className={"bridge " + textColor}>
        {t("auth.brige", { defaultValue: 'right' })}
      </span>

            <span className="sr-only">{t("auth.logoText")}</span>
        </Link>
    );
};

export default Logo;
