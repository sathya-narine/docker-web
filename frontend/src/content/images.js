// Photos from the Claybanks Township website, resized and converted to WebP
// (metadata stripped). Alt text describes what is visible; captions add context.
// NOTE: Captions on the hall timeline should be confirmed with the township.

export const lakeshore = {
  name: 'lakeshore', small: 800, large: 1600, width: 1600, height: 1200,
  alt: 'Lake Michigan and a sandy beach seen through green trees from the top of a bluff.',
};

export const newHall = {
  name: 'new-hall', small: 600, large: 1080, width: 1080, height: 810,
  alt: 'The new Claybanks Township Hall, a white building with a cupola, behind the round township sign and a flagpole flying the American flag.',
};

export const hallTimeline = [
  {
    name: 'old-hall', small: 600, large: 700, width: 700, height: 525,
    alt: 'The old township hall, a small white wood-sided building with a bell cupola, surrounded by snow.',
    caption: 'The original Claybanks Township Hall.',
  },
  {
    name: 'old-hall-trucks', small: 600, large: 1200, width: 1200, height: 904,
    alt: 'Two red fire trucks parked on a gravel lot near the old white hall.',
    caption: 'Fire crews arrive for the controlled burn of the old hall.',
  },
  {
    name: 'burn-1', small: 600, large: 1200, width: 1200, height: 904,
    alt: 'Two firefighters in protective gear holding a hose as the old hall burns.',
    caption: 'Firefighters manage the controlled burn.',
  },
  {
    name: 'burn-2', small: 600, large: 1200, width: 1200, height: 900,
    alt: 'The wooden frame of the old hall engulfed in flames.',
    caption: 'The old building comes down, clearing the way for the new hall.',
  },
  {
    name: 'foundation', small: 600, large: 1200, width: 1200, height: 853,
    alt: 'A new foundation with blue insulated forms on a sandy lot, surrounded by pine trees.',
    caption: 'Work begins on the new foundation.',
  },
  {
    name: 'framing-1', small: 600, large: 1200, width: 1200, height: 817,
    alt: 'Wooden wall frames being raised on the new foundation.',
    caption: 'The first walls go up.',
  },
  {
    name: 'framing-2', small: 600, large: 1200, width: 1200, height: 716,
    alt: 'The full outline of the new hall with exterior walls framed and covered in plywood.',
    caption: 'All exterior walls are framed and sheathed.',
  },
  {
    name: 'walls-wrapped', small: 600, large: 1200, width: 1200, height: 787,
    alt: 'The walls covered in white house wrap and held in place with diagonal braces.',
    caption: 'Walls are wrapped to keep out weather.',
  },
  {
    name: 'roof-trusses', small: 600, large: 1200, width: 1200, height: 720,
    alt: 'Wooden roof trusses set in a row across the top of the wrapped walls.',
    caption: 'Roof trusses are installed.',
  },
  {
    name: 'roof-sheathing', small: 600, large: 1200, width: 1200, height: 900,
    alt: 'The roof covered in sheathing, with stacks of lumber in the foreground.',
    caption: 'The roof deck is completed.',
  },
  {
    name: 'roofing-1', small: 600, large: 1200, width: 1200, height: 895,
    alt: 'The building with roof underlayment on and a framed bell tower at the front entrance.',
    caption: 'The front bell tower is framed.',
  },
  {
    name: 'roofing-2', small: 600, large: 1200, width: 1200, height: 883,
    alt: 'The nearly enclosed hall with windows installed and green roof underlayment.',
    caption: 'Windows are installed and the building is enclosed.',
  },
  {
    ...newHall,
    caption: 'The finished Township Hall at 7577 W. Cleveland Rd., where Board meetings are now held.',
  },
];

// Township Park slideshow (Park page). Originals are 900 x 500.
const parkPhoto = (n, alt) => ({ name: `park-slide-${n}`, small: 800, large: 1600, width: 900, height: 500, alt });
export const parkPhotos = [
  parkPhoto(8, 'Lake Michigan and a long sandy beach seen from the wooded bluff, with stairs leading down through the dune grass.'),
  parkPhoto(1, 'A wide mowed lawn with picnic tables and fire rings, and a covered pavilion flying the American flag beyond the trees.'),
  parkPhoto(2, 'The red open-sided picnic pavilion with tables underneath, a swing set and play structure beside it, and a gravel road in front.'),
  parkPhoto(3, 'A wooden boardwalk with railings winding through green forest.'),
  parkPhoto(4, 'The American and Michigan flags on a flagpole beside the gravel campground loop, with campsites and picnic tables under shade trees.'),
  parkPhoto(5, 'Green picnic tables and fire rings spread across a grassy, tree-shaded campground.'),
  parkPhoto(6, 'Open campsites with picnic tables among tall leafy trees, and a small green building in the middle of the lawn.'),
];

export const cemeteries = {
  name: 'cemeteries', small: 800, large: 1600, width: 480, height: 640,
  alt: 'A group of about fifteen volunteers of all ages holding rakes on a gravel path among tall pine trees, with one person in a wheelchair at the front.',
};
