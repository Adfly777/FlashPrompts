/**
 * Remotion Root — Registers all compositions for the Remotion Studio & CLI.
 */
import { Composition } from "remotion";
import { UnimentePromo } from "./UnimentePromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UnimentePromo"
        component={UnimentePromo}
        durationInFrames={30 * 30} // 30 seconds @ 30fps
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Add more compositions here for different cuts */}
      <Composition
        id="UnimentePromo-Short"
        component={UnimentePromo}
        durationInFrames={15 * 30} // 15-second short cut
        fps={30}
        width={1080}
        height={1920} // vertical for socials
      />
    </>
  );
};
