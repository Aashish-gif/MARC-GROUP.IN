# MARC-GROUP.IN

Public website of Marc Group, wholesale footwear, Bardoli (Surat).

Next.js, TypeScript, Tailwind, GSAP and Lenis. The lit shoe at the top is one WebGL2 shader written for this site (`src/lib/lit.ts`), without a 3D library. It reads the photo in `public/hero/shoe.webp` and its light map in `public/hero/map.webp`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

| What                               | Where                                        |
| ---------------------------------- | -------------------------------------------- |
| Phone, address, firms, app version | `src/lib/site.ts`                            |
| Pairs shown on the shelf           | `src/lib/shoes.ts`, photos in `public/shoes` |
| App file behind the QR code        | `public/downloads`, or `APP_DOWNLOAD_URL`    |
| Settings                           | copy `.env.example` to `.env.local`          |

The QR code and every download button open `/app`, so a printed QR code keeps working when the app file changes. Facts still missing show as dashed boxes in the footer.
