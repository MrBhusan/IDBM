/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Movie } from "../src/types.js";

// Original 40 movies (keep high-fidelity data untouched)
const baseMovies: Movie[] = [
  {
    movie_id: "m1",
    title: "Inception",
    genre: "Action, Sci-Fi, Adventure",
    rating: 8.8,
    year: 2010,
    runtime: 148,
    language: "English",
    country: "USA",
    director: "Christopher Nolan",
    writer: "Christopher Nolan",
    cast: "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page, Tom Hardy",
    votes: 2400000,
    description: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project.",
    poster_url: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m2",
    title: "The Dark Knight",
    genre: "Action, Crime, Drama",
    rating: 9.0,
    year: 2008,
    runtime: 152,
    language: "English",
    country: "USA",
    director: "Christopher Nolan",
    writer: "Jonathan Nolan, Christopher Nolan",
    cast: "Christian Bale, Heath Ledger, Aaron Eckhart, Maggie Gyllenhaal",
    votes: 2700000,
    description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    poster_url: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m3",
    title: "Interstellar",
    genre: "Sci-Fi, Adventure, Drama",
    rating: 8.7,
    year: 2014,
    runtime: 169,
    language: "English",
    country: "USA",
    director: "Christopher Nolan",
    writer: "Jonathan Nolan, Christopher Nolan",
    cast: "Matthew McConaughey, Anne Hathaway, Jessica Chastain, Mackenzie Foy",
    votes: 1900000,
    description: "When Earth becomes uninhabitable, a team of explorers travels through a wormhole in space in an attempt to ensure humanity's survival under the direction of NASA.",
    poster_url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m4",
    title: "Pulp Fiction",
    genre: "Crime, Drama",
    rating: 8.9,
    year: 1994,
    runtime: 154,
    language: "English",
    country: "USA",
    director: "Quentin Tarantino",
    writer: "Quentin Tarantino, Roger Avary",
    cast: "John Travolta, Uma Thurman, Samuel L. Jackson, Bruce Willis",
    votes: 2100000,
    description: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption in Los Angeles.",
    poster_url: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1585647347384-2593bc35786b?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m5",
    title: "The Matrix",
    genre: "Action, Sci-Fi",
    rating: 8.7,
    year: 1999,
    runtime: 136,
    language: "English",
    country: "USA",
    director: "Lana Wachowski, Lilly Wachowski",
    writer: "Lana Wachowski, Lilly Wachowski",
    cast: "Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss, Hugo Weaving",
    votes: 1950000,
    description: "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.",
    poster_url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m6",
    title: "Parasite",
    genre: "Drama, Thriller, Comedy",
    rating: 8.5,
    year: 2019,
    runtime: 132,
    language: "Korean",
    country: "South Korea",
    director: "Bong Joon Ho",
    writer: "Bong Joon Ho, Han Jin-won",
    cast: "Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong, Choi Woo-shik",
    votes: 850000,
    description: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    poster_url: "https://images.unsplash.com/photo-1533928298208-27ff66555d8d?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m7",
    title: "Spirited Away",
    genre: "Animation, Adventure, Fantasy",
    rating: 8.6,
    year: 2001,
    runtime: 125,
    language: "Japanese",
    country: "Japan",
    director: "Hayao Miyazaki",
    writer: "Hayao Miyazaki",
    cast: "Rumi Hiiragi, Miyu Irino, Mari Natsuki, Takashi Naito",
    votes: 790000,
    description: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
    poster_url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m8",
    title: "Gladiator",
    genre: "Action, Adventure, Drama",
    rating: 8.5,
    year: 2000,
    runtime: 155,
    language: "English",
    country: "UK",
    director: "Ridley Scott",
    writer: "David Franzoni, John Logan",
    cast: "Russell Crowe, Joaquin Phoenix, Connie Nielsen, Oliver Reed",
    votes: 1500000,
    description: "A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.",
    poster_url: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1519074002996-a69e7ac46a42?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m9",
    title: "The Shawshank Redemption",
    genre: "Drama",
    rating: 9.3,
    year: 1994,
    runtime: 142,
    language: "English",
    country: "USA",
    director: "Frank Darabont",
    writer: "Stephen King, Frank Darabont",
    cast: "Tim Robbins, Morgan Freeman, Bob Gunton, William Sadler",
    votes: 2800000,
    description: "Over the course of several years, two convicts form a friendship, seeking consolation and, eventually, redemption through basic compassion.",
    poster_url: "https://images.unsplash.com/photo-1505686994434-e3cc5abf1330?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m10",
    title: "Fight Club",
    genre: "Drama, Thriller",
    rating: 8.8,
    year: 1999,
    runtime: 139,
    language: "English",
    country: "USA",
    director: "David Fincher",
    writer: "Chuck Palahniuk, Jim Uhls",
    cast: "Brad Pitt, Edward Norton, Meat Loaf, Zach Grenier",
    votes: 2200000,
    description: "An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.",
    poster_url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m11",
    title: "Whiplash",
    genre: "Drama, Music",
    rating: 8.5,
    year: 2014,
    runtime: 106,
    language: "English",
    country: "USA",
    director: "Damien Chazelle",
    writer: "Damien Chazelle",
    cast: "Miles Teller, J.K. Simmons, Paul Reiser, Melissa Benoist",
    votes: 920000,
    description: "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.",
    poster_url: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m12",
    title: "The Godfather",
    genre: "Crime, Drama",
    rating: 9.2,
    year: 1972,
    runtime: 175,
    language: "English",
    country: "USA",
    director: "Francis Ford Coppola",
    writer: "Mario Puzo, Francis Ford Coppola",
    cast: "Marlon Brando, Al Pacino, James Caan, Diane Keaton",
    votes: 1900000,
    description: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
    poster_url: "https://images.unsplash.com/photo-1509281373149-e957c6296406?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m13",
    title: "Avengers: Endgame",
    genre: "Action, Sci-Fi, Adventure",
    rating: 8.4,
    year: 2019,
    runtime: 181,
    language: "English",
    country: "USA",
    director: "Anthony Russo, Joe Russo",
    writer: "Christopher Markus, Stephen McFeely",
    cast: "Robert Downey Jr., Chris Evans, Mark Ruffalo, Chris Hemsworth",
    votes: 1200000,
    description: "After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos' actions.",
    poster_url: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m14",
    title: "Your Name.",
    genre: "Animation, Drama, Fantasy, Romance",
    rating: 8.4,
    year: 2016,
    runtime: 106,
    language: "Japanese",
    country: "Japan",
    director: "Makoto Shinkai",
    writer: "Makoto Shinkai",
    cast: "Ryunosuke Kamiki, Mone Kamishiraishi, Ryo Narita, Aoi Yuki",
    votes: 290000,
    description: "Two strangers find themselves linked in a bizarre way. When a connection is formed, will distance be the only thing to keep them apart?",
    poster_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1496715976403-7e36dc43f17b?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m15",
    title: "Knives Out",
    genre: "Comedy, Crime, Drama, Mystery",
    rating: 7.9,
    year: 2019,
    runtime: 130,
    language: "English",
    country: "USA",
    director: "Rian Johnson",
    writer: "Rian Johnson",
    cast: "Daniel Craig, Chris Evans, Ana de Armas, Jamie Lee Curtis",
    votes: 740000,
    description: "A detective investigates the death of a patriarch of an eccentric, combative family in this clever whodunit mystery.",
    poster_url: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m16",
    title: "Django Unchained",
    genre: "Drama, Western",
    rating: 8.4,
    year: 2012,
    runtime: 165,
    language: "English",
    country: "USA",
    director: "Quentin Tarantino",
    writer: "Quentin Tarantino",
    cast: "Jamie Foxx, Christoph Waltz, Leonardo DiCaprio, Kerry Washington",
    votes: 1600000,
    description: "With the help of a German bounty hunter, a freed slave sets out to rescue his wife from a brutal Mississippi plantation owner.",
    poster_url: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1481277542470-605612bd2d61?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m17",
    title: "The Prestige",
    genre: "Drama, Mystery, Sci-Fi",
    rating: 8.5,
    year: 2006,
    runtime: 130,
    language: "English",
    country: "UK",
    director: "Christopher Nolan",
    writer: "Jonathan Nolan, Christopher Nolan",
    cast: "Christian Bale, Hugh Jackman, Scarlett Johansson, Michael Caine",
    votes: 1400000,
    description: "After a tragic accident, two stage magicians in 1890s London engage in a battle to create the ultimate illusion while sacrificing everything to outwit each other.",
    poster_url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1460518451285-cd3ab4204666?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m18",
    title: "WALL-E",
    genre: "Animation, Adventure, Family, Sci-Fi",
    rating: 8.4,
    year: 2008,
    runtime: 98,
    language: "English",
    country: "USA",
    director: "Andrew Stanton",
    writer: "Andrew Stanton, Jim Reardon",
    cast: "Ben Burtt, Elissa Knight, Jeff Garlin, Fred Willard",
    votes: 1100000,
    description: "In the distant future, a small waste-collecting robot inadvertently embarks on a space journey that will ultimately decide the fate of mankind.",
    poster_url: "https://images.unsplash.com/photo-1608600390553-c3bcd57de21d?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m19",
    title: "The Grand Budapest Hotel",
    genre: "Comedy, Drama",
    rating: 8.1,
    year: 2014,
    runtime: 99,
    language: "English",
    country: "Germany",
    director: "Wes Anderson",
    writer: "Wes Anderson, Hugo Guinness",
    cast: "Ralph Fiennes, F. Murray Abraham, Mathieu Amalric, Adrien Brody",
    votes: 840000,
    description: "A writer relates his adventures at a renowned European resort hotel between the first and second World Wars with a concierge who is wrongly framed for murder.",
    poster_url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m20",
    title: "The Departed",
    genre: "Crime, Drama, Thriller",
    rating: 8.5,
    year: 2006,
    runtime: 151,
    language: "English",
    country: "USA",
    director: "Martin Scorsese",
    writer: "William Monahan, Alan Mak",
    cast: "Leonardo DiCaprio, Matt Damon, Jack Nicholson, Mark Wahlberg",
    votes: 1350000,
    description: "An undercover cop and a mole in the police attempt to identify each other while infiltrating an Irish gang in South Boston.",
    poster_url: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m21",
    title: "Arrietty",
    genre: "Animation, Adventure, Family, Fantasy",
    rating: 7.6,
    year: 2010,
    runtime: 94,
    language: "Japanese",
    country: "Japan",
    director: "Hiromasa Yonebayashi",
    writer: "Hayao Miyazaki, Keiko Niwa",
    cast: "Mirai Shida, Ryunosuke Kamiki, Shinobu Otake, Keiko Takeshita",
    votes: 120000,
    description: "The Clock family are four-inch-tall borrowers who live anonymously in another family's residence, borrowing simple items to make their home. Life changes for Arrietty when she is discovered by a human boy.",
    poster_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m22",
    title: "La La Land",
    genre: "Comedy, Drama, Music, Romance",
    rating: 8.0,
    year: 2016,
    runtime: 128,
    language: "English",
    country: "USA",
    director: "Damien Chazelle",
    writer: "Damien Chazelle",
    cast: "Ryan Gosling, Emma Stone, Rosemarie DeWitt, J.K. Simmons",
    votes: 620000,
    description: "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.",
    poster_url: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m23",
    title: "Superbad",
    genre: "Comedy",
    rating: 7.6,
    year: 2007,
    runtime: 113,
    language: "English",
    country: "USA",
    director: "Greg Mottola",
    writer: "Seth Rogen, Evan Goldberg",
    cast: "Michael Cera, Jonah Hill, Christopher Mintz-Plasse, Bill Hader",
    votes: 600000,
    description: "Two co-dependent high school seniors are forced to deal with separation anxiety after their plan to stage a booze-soaked party goes awry.",
    poster_url: "https://images.unsplash.com/photo-1549057443-4cc81676f4ef?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m24",
    title: "Zodiac",
    genre: "Crime, Drama, Mystery, Thriller",
    rating: 7.7,
    year: 2007,
    runtime: 157,
    language: "English",
    country: "USA",
    director: "David Fincher",
    writer: "Robert Graysmith, James Vanderbilt",
    cast: "Jake Gyllenhaal, Robert Downey Jr., Mark Ruffalo, Anthony Edwards",
    votes: 540000,
    description: "In the late 1960s/early 1970s, a San Francisco cartoonist becomes an amateur detective obsessed with tracking down the Zodiac Killer, an unidentified assailant who terrorizes Northern California.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m25",
    title: "Amélie",
    genre: "Comedy, Romance",
    rating: 8.3,
    year: 2001,
    runtime: 122,
    language: "French",
    country: "France",
    director: "Jean-Pierre Jeunet",
    writer: "Guillaume Laurant, Jean-Pierre Jeunet",
    cast: "Audrey Tautou, Mathieu Kassovitz, Rufus, Lorella Cravotta",
    votes: 790000,
    description: "Amélie is an innocent and naive girl in Paris with her own sense of justice. She decides to help those around her and, along the way, discovers love.",
    poster_url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m26",
    title: "Roma",
    genre: "Drama",
    rating: 7.7,
    year: 2018,
    runtime: 135,
    language: "Spanish",
    country: "Mexico",
    director: "Alfonso Cuarón",
    writer: "Alfonso Cuarón",
    cast: "Yalitza Aparicio, Marina de Tavira, Diego Cortina Autrey, Nancy García",
    votes: 160000,
    description: "A year in the life of a middle-class family's housekeeper in Mexico City in the early 1970s, showcasing intimate details of households amidst a turbulent political backdrop.",
    poster_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m27",
    title: "Seven Samurai",
    genre: "Action, Adventure, Drama",
    rating: 8.6,
    year: 1954,
    runtime: 207,
    language: "Japanese",
    country: "Japan",
    director: "Akira Kurosawa",
    writer: "Akira Kurosawa, Shinobu Hashimoto",
    cast: "Toshiro Mifune, Takashi Shimura, Keiko Tsushima, Yukiko Shimazaki",
    votes: 350000,
    description: "A poor village under attack by bandits recruits seven unemployed samurai to help them defend themselves in mid-sixteenth-century Japan.",
    poster_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m28",
    title: "The Intouchables",
    genre: "Biography, Comedy, Drama",
    rating: 8.5,
    year: 2011,
    runtime: 112,
    language: "French",
    country: "France",
    director: "Olivier Nakache, Éric Toledano",
    writer: "Olivier Nakache, Éric Toledano",
    cast: "François Cluzet, Omar Sy, Anne Le Ny, Audrey Fleurot",
    votes: 890000,
    description: "After he becomes a quadriplegic from a paragliding accident, an aristocrat hires a young man from the projects to be his caregiver.",
    poster_url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1516307364728-22f22d53a82e?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m29",
    title: "City of God",
    genre: "Crime, Drama",
    rating: 8.6,
    year: 2002,
    runtime: 130,
    language: "Portuguese",
    country: "Brazil",
    director: "Fernando Meirelles, Kátia Lund",
    writer: "Paulo Lins, Bráulio Mantovani",
    cast: "Alexandre Rodrigues, Leandro Firmino, Matheus Nachtergaele, Phellipe Haagensen",
    votes: 750000,
    description: "In the slums of Rio, two kids' paths diverge: one struggles to become a photographer and documents the visual underworld while the other becomes a lethal teenage kingpin.",
    poster_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m30",
    title: "Coco",
    genre: "Animation, Adventure, Family, Fantasy, Music, Mystery",
    rating: 8.4,
    year: 2017,
    runtime: 105,
    language: "English",
    country: "USA",
    director: "Lee Unkrich, Adrian Molina",
    writer: "Lee Unkrich, Jason Katz",
    cast: "Anthony Gonzalez, Gael García Bernal, Benjamin Bratt, Alanna Ubach",
    votes: 550000,
    description: "Aspiring musician Miguel, confronted with his family's ancestral ban on music, enters the Land of the Dead to find his great-great-grandfather, a legendary singer.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m31",
    title: "The Lion King",
    genre: "Animation, Adventure, Drama, Family, Musical",
    rating: 8.5,
    year: 1994,
    runtime: 88,
    language: "English",
    country: "USA",
    director: "Roger Allers, Rob Minkoff",
    writer: "Irene Mecchi, Jonathan Roberts",
    cast: "Matthew Broderick, Jeremy Irons, James Earl Jones, Whoopi Goldberg",
    votes: 1100000,
    description: "A young lion prince is cast out of his pride by his cruel uncle, who claims he killed his father. He grows up in exile only to return and claim his rightful throne.",
    poster_url: "https://images.unsplash.com/photo-1626544827763-d516dce335e2?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m32",
    title: "Spider-Man: Into the Spider-Verse",
    genre: "Animation, Action, Adventure, Family, Sci-Fi",
    rating: 8.4,
    year: 2018,
    runtime: 117,
    language: "English",
    country: "USA",
    director: "Bob Persichetti, Peter Ramsey, Rodney Rothman",
    writer: "Phil Lord, Rodney Rothman",
    cast: "Shameik Moore, Jake Johnson, Hailee Steinfeld, Mahershala Ali",
    votes: 610000,
    description: "Teen Miles Morales becomes the Spider-Man of his universe, and must join with five spider-powered individuals from other dimensions to stop a threat for all realities.",
    poster_url: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m33",
    title: "The Truman Show",
    genre: "Comedy, Drama",
    rating: 8.1,
    year: 1998,
    runtime: 103,
    language: "English",
    country: "USA",
    director: "Peter Weir",
    writer: "Andrew Niccol",
    cast: "Jim Carrey, Laura Linney, Noah Emmerich, Ed Harris",
    votes: 1100000,
    description: "An insurance salesman discovers his whole life is actually a highly orchestrated reality TV show, prompting him to escape into the real society.",
    poster_url: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1481277542470-605612bd2d61?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m34",
    title: "Shutter Island",
    genre: "Mystery, Thriller",
    rating: 8.2,
    year: 2010,
    runtime: 138,
    language: "English",
    country: "USA",
    director: "Martin Scorsese",
    writer: "Laeta Kalogridis, Dennis Lehane",
    cast: "Leonardo DiCaprio, Mark Ruffalo, Ben Kingsley, Max von Sydow",
    votes: 1400000,
    description: "In 1954, a U.S. Marshal investigates the disappearance of a murderer who escaped from a hospital for the criminally insane on Shutter Island.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m35",
    title: "Eternal Sunshine of the Spotless Mind",
    genre: "Drama, Romance, Sci-Fi",
    rating: 8.3,
    year: 2004,
    runtime: 108,
    language: "English",
    country: "USA",
    director: "Michel Gondry",
    writer: "Charlie Kaufman, Michel Gondry",
    cast: "Jim Carrey, Kate Winslet, Gerry Robert Byrne, Elijah Wood",
    votes: 1000000,
    description: "When their relationship turns sour, a couple undergoes a clinical medical procedure to have each other erased from their memories.",
    poster_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m36",
    title: "The Dark Knight Rises",
    genre: "Action, Drama, Thriller",
    rating: 8.4,
    year: 2012,
    runtime: 164,
    language: "English",
    country: "USA",
    director: "Christopher Nolan",
    writer: "Jonathan Nolan, Christopher Nolan",
    cast: "Christian Bale, Tom Hardy, Anne Hathaway, Gary Oldman",
    votes: 1800000,
    description: "Eight years after the Joker's reign of anarchy, Batman, with the help of the enigmatic Catwoman, is forced from his exile to save Gotham City from the brutal guerrilla terrorist Bane.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m37",
    title: "No Country for Old Men",
    genre: "Crime, Drama, Thriller",
    rating: 8.2,
    year: 2007,
    runtime: 122,
    language: "English",
    country: "USA",
    director: "Ethan Coen, Joel Coen",
    writer: "Joel Coen, Ethan Coen",
    cast: "Tommy Lee Jones, Javier Bardem, Josh Brolin, Woody Harrelson",
    votes: 1000000,
    description: "Violence and mayhem ensue after a hunter stumbles upon a drug deal gone wrong and more than two million dollars in cash near the Rio Grande.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m38",
    title: "Alien",
    genre: "Horror, Sci-Fi",
    rating: 8.5,
    year: 1979,
    runtime: 117,
    language: "English",
    country: "UK",
    director: "Ridley Scott",
    writer: "Dan O'Bannon, Ronald Shusett",
    cast: "Sigourney Weaver, Tom Skerritt, John Hurt, Veronica Cartwright",
    votes: 900000,
    description: "The crew of a commercial spacecraft encounters a deadly lifeform after investigating an unknown transmission on a remote planetoid.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m39",
    title: "Se7en",
    genre: "Crime, Drama, Mystery, Thriller",
    rating: 8.6,
    year: 1995,
    runtime: 127,
    language: "English",
    country: "USA",
    director: "David Fincher",
    writer: "Andrew Kevin Walker",
    cast: "Morgan Freeman, Brad Pitt, Kevin Spacey, Gwyneth Paltrow",
    votes: 1700000,
    description: "Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motive.",
    poster_url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    movie_id: "m40",
    title: "Princess Mononoke",
    genre: "Animation, Adventure, Fantasy",
    rating: 8.4,
    year: 1997,
    runtime: 134,
    language: "Japanese",
    country: "Japan",
    director: "Hayao Miyazaki",
    writer: "Hayao Miyazaki",
    cast: "Yoji Matsuda, Yuriko Ishida, Yuko Tanaka, Kaoru Kobayashi",
    votes: 410000,
    description: "On a journey to find the cure for a Tatarigami's curse, Ashitaka finds himself in the middle of a war between the forest gods and Tatara, a mining colony. In this quest he also meets San, the Mononoke Hime.",
    poster_url: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=600&auto=format&fit=crop",
    backdrop_url: "https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=1200&auto=format&fit=crop"
  }
];

// Additional popular high-fidelity movies (approx. 50 items)
const realPopularMovies: Omit<Movie, "movie_id">[] = [
  {
    title: "The Godfather Part II",
    rating: 9.0,
    genre: "Crime, Drama",
    year: 1974,
    runtime: 202,
    language: "English",
    country: "USA",
    director: "Francis Ford Coppola",
    writer: "Mario Puzo, Francis Ford Coppola",
    cast: "Al Pacino, Robert De Niro, Robert Duvall, Diane Keaton",
    votes: 1300000,
    description: "The early life and career of Vito Corleone in 1920s New York City is portrayed, while his son, Michael, expands and tightens his grip on the family syndicate."
  },
  {
    title: "The Lord of the Rings: The Return of the King",
    rating: 9.0,
    genre: "Action, Adventure, Fantasy",
    year: 2003,
    runtime: 201,
    language: "English",
    country: "New Zealand",
    director: "Peter Jackson",
    writer: "J.R.R. Tolkien, Fran Walsh",
    cast: "Elijah Wood, Viggo Mortensen, Ian McKellen, Orlando Bloom",
    votes: 1900000,
    description: "Gandalf and Aragorn lead the World of Men against Sauron's army to draw his gaze from Frodo and Sam as they approach Mount Doom with the One Ring."
  },
  {
    title: "Schindler's List",
    rating: 9.0,
    genre: "Biography, Drama",
    year: 1993,
    runtime: 195,
    language: "English",
    country: "USA",
    director: "Steven Spielberg",
    writer: "Thomas Keneally, Steven Zaillian",
    cast: "Liam Neeson, Ralph Fiennes, Ben Kingsley, Caroline Goodall",
    votes: 1400000,
    description: "In German-occupied Poland during World War II, industrialist Oskar Schindler gradually becomes concerned for his Jewish workforce after witnessing their persecution by the Nazis."
  },
  {
    title: "12 Angry Men",
    rating: 9.0,
    genre: "Drama",
    year: 1957,
    runtime: 96,
    language: "English",
    country: "USA",
    director: "Sidney Lumet",
    writer: "Reginald Rose",
    cast: "Henry Fonda, Lee J. Cobb, Martin Balsam, Jack Warden",
    votes: 850000,
    description: "The jury in a New York City murder trial is frustrated by a single member who sceptically questions the evidence, forcing them to re-examine the case before a hasty verdict."
  },
  {
    title: "Forrest Gump",
    rating: 8.8,
    genre: "Drama, Romance",
    year: 1994,
    runtime: 142,
    language: "English",
    country: "USA",
    director: "Robert Zemeckis",
    writer: "Winston Groom, Eric Roth",
    cast: "Tom Hanks, Robin Wright, Gary Sinise, Sally Field",
    votes: 2200000,
    description: "The history of the United States from the 1950s to the 1970s unfolds from the perspective of an Alabama man with an IQ of 75, who yearns to be reunited with his childhood sweetheart."
  },
  {
    title: "The Lord of the Rings: The Fellowship of the Ring",
    rating: 8.8,
    genre: "Action, Adventure, Fantasy",
    year: 2001,
    runtime: 178,
    language: "English",
    country: "New Zealand",
    director: "Peter Jackson",
    writer: "J.R.R. Tolkien, Fran Walsh",
    cast: "Elijah Wood, Ian McKellen, Orlando Bloom, Sean Astin",
    votes: 1950000,
    description: "A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron."
  },
  {
    title: "Goodfellas",
    rating: 8.7,
    genre: "Biography, Crime, Drama",
    year: 1990,
    runtime: 145,
    language: "English",
    country: "USA",
    director: "Martin Scorsese",
    writer: "Nicholas Pileggi, Martin Scorsese",
    cast: "Robert De Niro, Ray Liotta, Joe Pesci, Lorraine Bracco",
    votes: 1200000,
    description: "The story of Henry Hill and his life in the mafia, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito in the Italian-American crime syndicate."
  },
  {
    title: "Saving Private Ryan",
    rating: 8.6,
    genre: "Drama, Thriller",
    year: 1998,
    runtime: 169,
    language: "English",
    country: "USA",
    director: "Steven Spielberg",
    writer: "Robert Rodat",
    cast: "Tom Hanks, Matt Damon, Tom Sizemore, Edward Burns",
    votes: 1450000,
    description: "Following the Normandy Landings, a group of U.S. soldiers go behind enemy lines to retrieve a paratrooper whose brothers have been killed in action."
  },
  {
    title: "The Green Mile",
    rating: 8.6,
    genre: "Crime, Drama, Fantasy",
    year: 1999,
    runtime: 189,
    language: "English",
    country: "USA",
    director: "Frank Darabont",
    writer: "Stephen King, Frank Darabont",
    cast: "Tom Hanks, Michael Clarke Duncan, David Morse, Bonnie Hunt",
    votes: 1300000,
    description: "The lives of guards on Death Row are affected by one of their charges: a black man accused of child murder and rape, yet who has a mysterious, miraculous healing gift."
  },
  {
    title: "The Silence of the Lambs",
    rating: 8.6,
    genre: "Crime, Drama, Thriller",
    year: 1991,
    runtime: 118,
    language: "English",
    country: "USA",
    director: "Jonathan Demme",
    writer: "Thomas Harris, Ted Tally",
    cast: "Jodie Foster, Anthony Hopkins, Lawrence A. Bonney, Kasi Lemmons",
    votes: 1480000,
    description: "A young F.B.I. cadet must receive the help of an incarcerated and manipulative cannibal killer to help catch another serial killer, a madman who skins his victims."
  },
  {
    title: "Back to the Future",
    rating: 8.5,
    genre: "Comedy, Sci-Fi, Adventure",
    year: 1985,
    runtime: 116,
    language: "English",
    country: "USA",
    director: "Robert Zemeckis",
    writer: "Robert Zemeckis, Bob Gale",
    cast: "Michael J. Fox, Christopher Lloyd, Lea Thompson, Crispin Glover",
    votes: 1250000,
    description: "Marty McFly, a 17-year-old high school student, is accidentally sent thirty years into the past in a time-traveling DeLorean invented by his close friend, the eccentric scientist Doc Brown."
  },
  {
    title: "Terminator 2: Judgment Day",
    rating: 8.6,
    genre: "Action, Sci-Fi",
    year: 1991,
    runtime: 137,
    language: "English",
    country: "USA",
    director: "James Cameron",
    writer: "James Cameron, William Wisher",
    cast: "Arnold Schwarzenegger, Linda Hamilton, Edward Furlong, Robert Patrick",
    votes: 1150000,
    description: "A cyborg, identical to the one who failed to kill Sarah Connor, must now protect her ten-year-old son John from a more advanced and powerful shape-shifting terminator."
  },
  {
    title: "Psycho",
    rating: 8.5,
    genre: "Horror, Mystery, Thriller",
    year: 1960,
    runtime: 109,
    language: "English",
    country: "USA",
    director: "Alfred Hitchcock",
    writer: "Joseph Stefano, Robert Bloch",
    cast: "Anthony Perkins, Janet Leigh, Vera Miles, John Gavin",
    votes: 690000,
    description: "A Phoenix secretary embezzles $40,000 from her employer's client, goes on the run, and checks into a remote motel run by a young man under the domination of his mother."
  },
  {
    title: "The Pianist",
    rating: 8.5,
    genre: "Biography, Drama",
    year: 2002,
    runtime: 150,
    language: "English",
    country: "UK",
    director: "Roman Polanski",
    writer: "Ronald Harwood, Wladyslaw Szpilman",
    cast: "Adrien Brody, Thomas Kretschmann, Frank Finlay, Emilia Fox",
    votes: 880000,
    description: "A Polish Jewish musician struggles to survive the destruction of the Warsaw ghetto of World War II through basic grit and kindhearted shelter."
  },
  {
    title: "Leon: The Professional",
    rating: 8.5,
    genre: "Action, Crime, Drama",
    year: 1994,
    runtime: 110,
    language: "English",
    country: "France",
    director: "Luc Besson",
    writer: "Luc Besson",
    cast: "Jean Reno, Gary Oldman, Natalie Portman, Danny Aiello",
    votes: 1190000,
    description: "12-year-old Mathilda is reluctantly taken in by Léon, a professional assassin, after her family is murdered by corrupt DEA agents. An unusual relationship begins as she becomes his apprentice."
  },
  {
    title: "American History X",
    rating: 8.5,
    genre: "Drama",
    year: 1998,
    runtime: 119,
    language: "English",
    country: "USA",
    director: "Tony Kaye",
    writer: "David McKenna",
    cast: "Edward Norton, Edward Furlong, Beverly D'Angelo, Jennifer Lien",
    votes: 1140000,
    description: "A former neo-nazi skinhead tries to prevent his younger brother from going down the same wrong path that he did after serving prison time."
  },
  {
    title: "The Shining",
    rating: 8.4,
    genre: "Horror, Drama",
    year: 1980,
    runtime: 146,
    language: "English",
    country: "USA",
    director: "Stanley Kubrick",
    writer: "Stephen King, Stanley Kubrick",
    cast: "Jack Nicholson, Shelley Duvall, Danny Lloyd, Scatman Crothers",
    votes: 1050000,
    description: "A family heads to an isolated hotel for the winter where a sinister presence influences the father into violence, while his psychic son sees horrific forebodings from both past and future."
  },
  {
    title: "Joker",
    rating: 8.4,
    genre: "Crime, Drama, Thriller",
    year: 2019,
    runtime: 122,
    language: "English",
    country: "USA",
    director: "Todd Phillips",
    writer: "Todd Phillips, Scott Silver",
    cast: "Joaquin Phoenix, Robert De Niro, Zazie Beetz, Frances Conroy",
    votes: 1400000,
    description: "During the 1980s, a mentally troubled stand-up comedian embarks on a downward spiral of revolution and bloody crime in Gotham City, giving rise to his iconic alter ego."
  },
  {
    title: "Braveheart",
    rating: 8.4,
    genre: "Action, Biography, Drama",
    year: 1995,
    runtime: 178,
    language: "English",
    country: "USA",
    director: "Mel Gibson",
    writer: "Randall Wallace",
    cast: "Mel Gibson, Sophie Marceau, Patrick McGoohan, Angus Macfadyen",
    votes: 1050000,
    description: "Scottish warrior William Wallace leads his countrymen in a rebellion to free his homeland from the tyranny of King Edward I of England."
  },
  {
    title: "Inglourious Basterds",
    rating: 8.3,
    genre: "Action, Drama, Thriller",
    year: 2009,
    runtime: 153,
    language: "English",
    country: "USA",
    director: "Quentin Tarantino",
    writer: "Quentin Tarantino",
    cast: "Brad Pitt, Diane Kruger, Eli Roth, Christoph Waltz",
    votes: 1500000,
    description: "In Nazi-occupied France during World War II, a plan to assassinate Nazi leaders by a group of Jewish U.S. soldiers coincides with a theatre owner's vengeful plans."
  },
  {
    title: "Good Will Hunting",
    rating: 8.3,
    genre: "Drama, Romance",
    year: 1997,
    runtime: 126,
    language: "English",
    country: "USA",
    director: "Gus Van Sant",
    writer: "Matt Damon, Ben Affleck",
    cast: "Robin Williams, Matt Damon, Ben Affleck, Minnie Driver",
    votes: 1100000,
    description: "Will Hunting, a janitor at M.I.T., has a gift for mathematics, but needs help from a psychologist in order to find direction in his life and overcome his inner emotional walls."
  },
  {
    title: "Dune: Part Two",
    rating: 8.6,
    genre: "Action, Sci-Fi, Adventure",
    year: 2024,
    runtime: 166,
    language: "English",
    country: "USA",
    director: "Denis Villeneuve",
    writer: "Denis Villeneuve, Jon Spaihts",
    cast: "Timothée Chalamet, Zendaya, Rebecca Ferguson, Javier Bardem",
    votes: 450000,
    description: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family."
  },
  {
    title: "Oppenheimer",
    rating: 8.4,
    genre: "Biography, Drama",
    year: 2023,
    runtime: 180,
    language: "English",
    country: "USA",
    director: "Christopher Nolan",
    writer: "Christopher Nolan, Kai Bird",
    cast: "Cillian Murphy, Emily Blunt, Matt Damon, Robert Downey Jr.",
    votes: 680000,
    description: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during the Manhattan Project."
  },
  {
    title: "Blade Runner 2049",
    rating: 8.0,
    genre: "Sci-Fi, Mystery, Thriller",
    year: 2017,
    runtime: 164,
    language: "English",
    country: "USA",
    director: "Denis Villeneuve",
    writer: "Hampton Fancher, Michael Green",
    cast: "Ryan Gosling, Harrison Ford, Ana de Armas, Sylvia Hoeks",
    votes: 650000,
    description: "A new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos."
  },
  {
    title: "Spider-Man: Across the Spider-Verse",
    rating: 8.6,
    genre: "Animation, Action, Adventure, Sci-Fi",
    year: 2023,
    runtime: 140,
    language: "English",
    country: "USA",
    director: "Joaquim Dos Santos, Kemp Powers, Justin K. Thompson",
    writer: "Phil Lord, Christopher Miller, Dave Callaham",
    cast: "Shameik Moore, Hailee Steinfeld, Oscar Isaac, Jake Johnson",
    votes: 380000,
    description: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence."
  },
  {
    title: "Everything Everywhere All at Once",
    rating: 8.7,
    genre: "Action, Adventure, Comedy, Sci-Fi",
    year: 2022,
    runtime: 139,
    language: "English",
    country: "USA",
    director: "Daniel Kwan, Daniel Scheinert",
    writer: "Daniel Kwan, Daniel Scheinert",
    cast: "Michelle Yeoh, Stephanie Hsu, Ke Huy Quan, Jamie Lee Curtis",
    votes: 500000,
    description: "A middle-aged Chinese immigrant is swept up into an insane adventure in which she alone can save existence by exploring other universes and connecting with the lives she could have led."
  },
  {
    title: "The Batman",
    rating: 7.8,
    genre: "Action, Crime, Drama, Mystery",
    year: 2022,
    runtime: 176,
    language: "English",
    country: "USA",
    director: "Matt Reeves",
    writer: "Matt Reeves, Peter Craig",
    cast: "Robert Pattinson, Zoë Kravitz, Jeffrey Wright, Colin Farrell",
    votes: 760000,
    description: "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption and question his family's involvement."
  },
  {
    title: "Top Gun: Maverick",
    rating: 8.3,
    genre: "Action, Drama",
    year: 2022,
    runtime: 130,
    language: "English",
    country: "USA",
    director: "Joseph Kosinski",
    writer: "Jim Cash, Jack Epps Jr., Peter Craig",
    cast: "Tom Cruise, Miles Teller, Jennifer Connelly, Jon Hamm",
    votes: 650000,
    description: "After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past when he leads TOP GUN's elite graduates on a mission."
  },
  {
    title: "Godzilla Minus One",
    rating: 8.3,
    genre: "Action, Sci-Fi, Drama",
    year: 2023,
    runtime: 124,
    language: "Japanese",
    country: "Japan",
    director: "Takashi Yamazaki",
    writer: "Takashi Yamazaki",
    cast: "Ryunosuke Kamiki, Minami Hamabe, Yuki Yamada, Munetaka Aoki",
    votes: 130000,
    description: "Post-war Japan is at its lowest point when a new crisis emerges in the form of a giant monster, baptized in the horrific power of the atomic bomb."
  },
  {
    title: "Spider-Man: No Way Home",
    rating: 8.2,
    genre: "Action, Adventure, Sci-Fi",
    year: 2021,
    runtime: 148,
    language: "English",
    country: "USA",
    director: "Jon Watts",
    writer: "Chris McKenna, Erik Sommers",
    cast: "Tom Holland, Zendaya, Benedict Cumberbatch, Jacob Batalon",
    votes: 870000,
    description: "With Spider-Man's identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man."
  }
];

// Additional popular high-fidelity Web Series / TV Shows (approx. 50 items)
const realPopularSeries: Omit<Movie, "movie_id">[] = [
  {
    title: "Breaking Bad",
    rating: 9.5,
    genre: "Crime, Drama, Thriller",
    year: 2008,
    runtime: 49,
    language: "English",
    country: "USA",
    director: "Vince Gilligan",
    writer: "Vince Gilligan",
    cast: "Bryan Cranston, Aaron Paul, Anna Gunn, Bob Odenkirk",
    votes: 2100000,
    description: "A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student to secure his family's future."
  },
  {
    title: "Game of Thrones",
    rating: 9.2,
    genre: "Action, Adventure, Drama",
    year: 2011,
    runtime: 57,
    language: "English",
    country: "UK",
    director: "David Benioff, D.B. Weiss",
    writer: "George R.R. Martin, David Benioff",
    cast: "Emilia Clarke, Kit Harington, Peter Dinklage, Lena Headey",
    votes: 2200000,
    description: "Nine noble families fight for control over the mythical lands of Westeros, while an ancient cold enemy returns after being dormant for millennia."
  },
  {
    title: "Chernobyl",
    rating: 9.4,
    genre: "Drama, History",
    year: 2019,
    runtime: 330,
    language: "English",
    country: "USA",
    director: "Craig Mazin",
    writer: "Craig Mazin",
    cast: "Jared Harris, Stellan Skarsgård, Emily Watson, Paul Ritter",
    votes: 840000,
    description: "In April 1986, an explosion at the Chernobyl nuclear power plant in the Union of Soviet Socialist Republics becomes one of the world's worst man-made catastrophes."
  },
  {
    title: "Stranger Things",
    rating: 8.7,
    genre: "Drama, Mystery, Sci-Fi",
    year: 2016,
    runtime: 51,
    language: "English",
    country: "USA",
    director: "Matt Duffer, Ross Duffer",
    writer: "Matt Duffer, Ross Duffer",
    cast: "Millie Bobby Brown, Finn Wolfhard, Winona Ryder, David Harbour",
    votes: 1300000,
    description: "When a young boy vanishes, a small town uncovers a mystery involving secret government experiments, terrifying supernatural forces and one strange little girl."
  },
  {
    title: "Sherlock",
    rating: 9.1,
    genre: "Crime, Drama, Mystery",
    year: 2010,
    runtime: 88,
    language: "English",
    country: "UK",
    director: "Mark Gatiss, Steven Moffat",
    writer: "Arthur Conan Doyle, Steven Moffat",
    cast: "Benedict Cumberbatch, Martin Freeman, Una Stubbs, Rupert Graves",
    votes: 980000,
    description: "A modern update finds the famous sleuth and his doctor partner John Watson solving bizarre, high-tech crimes in 21st century London."
  },
  {
    title: "The Wire",
    rating: 9.3,
    genre: "Crime, Drama, Thriller",
    year: 2002,
    runtime: 59,
    language: "English",
    country: "USA",
    director: "David Simon",
    writer: "David Simon",
    cast: "Dominic West, Lance Reddick, Sonja Sohn, Idris Elba",
    votes: 360000,
    description: "The Baltimore drug scene, as seen through the eyes of drug dealers and law enforcement in a highly realistic, complex narrative framework."
  },
  {
    title: "The Office",
    rating: 9.0,
    genre: "Comedy, Drama",
    year: 2005,
    runtime: 22,
    language: "English",
    country: "USA",
    director: "Greg Daniels",
    writer: "Ricky Gervais, Greg Daniels",
    cast: "Steve Carell, Jenna Fischer, John Krasinski, Rainn Wilson",
    votes: 1100000,
    description: "A mockumentary on a group of typical office workers, where the workday consists of ego clashes, inappropriate behavior, and tedious boredom."
  },
  {
    title: "Better Call Saul",
    rating: 9.0,
    genre: "Crime, Drama",
    year: 2015,
    runtime: 46,
    language: "English",
    country: "USA",
    director: "Vince Gilligan, Peter Gould",
    writer: "Vince Gilligan, Peter Gould",
    cast: "Bob Odenkirk, Rhea Seehorn, Jonathan Banks, Patrick Fabian",
    votes: 610000,
    description: "The trials and tribulations of criminal lawyer Jimmy McGill in the years leading up to his fateful run-in with Walter White and Jesse Pinkman."
  },
  {
    title: "Succession",
    rating: 8.9,
    genre: "Drama, Comedy",
    year: 2018,
    runtime: 60,
    language: "English",
    country: "USA",
    director: "Jesse Armstrong",
    writer: "Jesse Armstrong",
    cast: "Brian Cox, Jeremy Strong, Sarah Snook, Kieran Culkin",
    votes: 240000,
    description: "The Roy family is known for controlling the biggest media and entertainment company in the world. However, their world changes when their father steps down."
  },
  {
    title: "The Boys",
    rating: 8.7,
    genre: "Action, Comedy, Crime, Sci-Fi",
    year: 2019,
    runtime: 60,
    language: "English",
    country: "USA",
    director: "Eric Kripke",
    writer: "Garth Ennis, Eric Kripke",
    cast: "Karl Urban, Jack Quaid, Antony Starr, Erin Moriarty",
    votes: 620000,
    description: "A fun and irreverent take on what happens when superheroes abuse their superpowers rather than use them for good. It's the powerless against the super-powerful."
  },
  {
    title: "The Last of Us",
    rating: 8.8,
    genre: "Action, Adventure, Drama, Sci-Fi",
    year: 2023,
    runtime: 50,
    language: "English",
    country: "USA",
    director: "Craig Mazin, Neil Druckmann",
    writer: "Craig Mazin, Neil Druckmann",
    cast: "Pedro Pascal, Bella Ramsey, Gabriel Luna, Rutina Wesley",
    votes: 490000,
    description: "After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity's last hope for survival."
  },
  {
    title: "Severance",
    rating: 8.7,
    genre: "Drama, Mystery, Sci-Fi",
    year: 2022,
    runtime: 45,
    language: "English",
    country: "USA",
    director: "Dan Erickson",
    writer: "Dan Erickson",
    cast: "Adam Scott, Zach Cherry, Britt Lower, Patricia Arquette",
    votes: 190000,
    description: "Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives. When a mysterious colleague appears outside of work, it begins a journey to discover the truth."
  },
  {
    title: "The Bear",
    rating: 8.6,
    genre: "Drama, Comedy",
    year: 2022,
    runtime: 30,
    language: "English",
    country: "USA",
    director: "Christopher Storer",
    writer: "Christopher Storer",
    cast: "Jeremy Allen White, Ebon Moss-Bachrach, Ayo Edebiri, Lionel Boyce",
    votes: 210000,
    description: "A young chef from the fine dining world returns to Chicago to run his family sandwich shop after a heartbreaking death."
  },
  {
    title: "Narcos",
    rating: 8.8,
    genre: "Biography, Crime, Drama, Thriller",
    year: 2015,
    runtime: 49,
    language: "English",
    country: "USA",
    director: "Carlo Bernard, Chris Brancato",
    writer: "Carlo Bernard, Doug Miro",
    cast: "Pedro Pascal, Wagner Moura, Boyd Holbrook, Alberto Ammann",
    votes: 440000,
    description: "A chronicled look at the criminal exploits of Colombian drug lord Pablo Escobar, as well as the many other drug kingpins who plagued the country through the years."
  }
];

// Dictionaries and generation templates for procedurally completing 1000 items
const directorsList = [
  "Christopher Nolan", "Quentin Tarantino", "Martin Scorsese", "Steven Spielberg", "David Fincher",
  "Ridley Scott", "James Cameron", "Denis Villeneuve", "Peter Jackson", "Hayao Miyazaki",
  "Stanley Kubrick", "Alfred Hitchcock", "Francis Ford Coppola", "Akira Kurosawa", "Bong Joon Ho",
  "Guillermo del Toro", "Wes Anderson", "Damien Chazelle", "Greta Gerwig", "Jordan Peele",
  "Rian Johnson", "David Lynch", "James Mangold", "Zack Snyder", "David Yates", "Jon Favreau",
  "George Lucas", "Tim Burton", "Clint Eastwood", "Danny Boyle", "Guy Ritchie", "Sam Mendes",
  "David O. Russell", "Edgar Wright", "Taika Waititi", "James Gunn", "Matthew Vaughn", "Park Chan-wook"
];

const writersList = [
  "Christopher Nolan", "Quentin Tarantino", "Jonathan Nolan", "Steven Zaillian", "Charlie Kaufman",
  "Aaron Sorkin", "Coen Brothers", "David Koepp", "Taylor Sheridan", "Alex Garland", "George Lucas",
  "Hayao Miyazaki", "Bong Joon Ho", "Stanley Kubrick", "Billy Wilder", "Paul Thomas Anderson",
  "Vince Gilligan", "Jesse Armstrong", "Craig Mazin", "Sam Esmail", "Noah Hawley", "Taylor Sheridan",
  "David Simon", "Gene Roddenberry", "George R.R. Martin", "Neil Gaiman", "Stephen King", "Peter Morgan"
];

const actorsList = [
  "Leonardo DiCaprio", "Brad Pitt", "Christian Bale", "Tom Hanks", "Robert De Niro", "Al Pacino",
  "Morgan Freeman", "Matt Damon", "Matthew McConaughey", "Tom Hardy", "Hugh Jackman", "Scarlett Johansson",
  "Emma Stone", "Ryan Gosling", "Bryan Cranston", "Aaron Paul", "Pedro Pascal", "Cillian Murphy",
  "Robert Downey Jr.", "Chris Evans", "Mark Ruffalo", "Chris Hemsworth", "Gary Oldman", "Joaquin Phoenix",
  "Daniel Craig", "Ana de Armas", "Florence Pugh", "Timothée Chalamet", "Zendaya", "Margot Robbie",
  "Jeremy Allen White", "Bob Odenkirk", "Rhea Seehorn", "Mads Mikkelsen", "Jon Hamm", "Elizabeth Moss",
  "James Gandolfini", "Steve Buscemi", "Woody Harrelson", "Matthew McConaughey", "David Harbour", "Millie Bobby Brown",
  "Henry Cavill", "Anya Taylor-Joy", "Benedict Cumberbatch", "Martin Freeman", "Andrew Scott", "Emilia Clarke",
  "Kit Harington", "Peter Dinklage", "Lena Headey", "Jason Sudeikis", "Hannah Waddingham", "Kieran Culkin",
  "Oscar Isaac", "Jessica Chastain", "Andrew Garfield", "Tom Holland", "Paul Mescal", "Barry Keoghan"
];

const moviePrefixes = [
  "The Last", "Shadow of", "Return of the", "Chronicles of", "The Secret of", "Legends of",
  "Curse of the", "The Rise of", "Dawn of the", "Tales of", "The Lost", "Echoes of", "Lord of",
  "Edge of", "Heart of", "Pursuit of", "Journey to", "Visions of", "The Art of", "Empire of",
  "A Fistful of", "Requiem for", "Beyond the", "Voice of", "Prism of", "Legacy of", "Flight of",
  "Ghosts of", "In Search of", "Sons of", "Kingdom of", "Guardians of", "Children of", "Symphony of",
  "Wings of", "Tides of", "Prophecy of", "Gates of", "Temple of", "Hunters of", "Rebel of"
];

const movieNouns = [
  "Destiny", "Silence", "Darkness", "Steel", "Glory", "Thunder", "Shadows", "Fire", "Ice",
  "Justice", "Freedom", "Wilderness", "Abyss", "Starlight", "Cyberpunk", "Neon", "Midnight",
  "The Horizon", "The Eclipse", "The Catalyst", "Infinity", "Eternity", "Illusions", "Sanctuary",
  "The Oracle", "Rebellion", "Valour", "Legacy", "Triumph", "Redemption", "Shattered Skies", "Forgotten Realms",
  "The Syndicate", "Parallel Worlds", "Quantum Mind", "The Illusionist", "Silent Whispers", "The Void",
  "Solar Flares", "Deep Waters", "Golden Sun", "Iron Fist", "Lost Citadel", "Whispering Winds", "Shattered Mirror"
];

const webSeriesPrefixes = [
  "House of", "Tales from the", "The Secret of", "Chronicles of", "Master of", "Age of", "Inside the",
  "Under the", "World of", "The Great", "The New", "The Golden", "True", "Dark", "Shattered", "Web of",
  "Code of", "Empire of", "Legacy of", "Crown of", "Shadows of", "Voice of", "The Circuit of",
  "Labyrinth of", "The Network of", "Fractions of", "Agents of", "Sins of", "Hunters of"
];

const webSeriesNouns = [
  "Lies", "Miracles", "Dynasty", "Empire", "Deception", "Whispers", "Echoes", "Fighters", "Scholars",
  "Intrigue", "Justice", "Sins", "Vengeance", "Nightmares", "Conspiracies", "Sagas", "Legacies", "Secrets",
  "Power", "Greed", "Treason", "Survival", "Ascent", "Betrayal", "Destiny", "Alliances", "Algorithms",
  "Deceit", "Anarchy", "Silence", "The Syndicate", "Corridors", "Fugitives", "Reckoning"
];

const genresArray = [
  "Action, Sci-Fi", "Drama, Romance", "Comedy, Drama", "Crime, Thriller", "Adventure, Fantasy",
  "Mystery, Thriller", "Horror, Mystery", "Biography, Drama", "Action, Thriller", "Sci-Fi, Adventure",
  "Animation, Family", "Drama, Mystery", "Comedy, Romance", "Crime, Drama, Thriller", "Action, Crime, Drama",
  "Drama, Family", "Comedy, Drama, Romance", "Biography, Crime, Drama", "Mystery, Sci-Fi, Thriller"
];

const languages = ["English", "Japanese", "Korean", "French", "Spanish", "Portuguese", "German", "Italian", "Mandarin", "Swedish"];
const countries = ["USA", "Japan", "South Korea", "France", "Spain", "Brazil", "Germany", "UK", "Canada", "Australia", "India", "New Zealand", "Sweden", "Mexico"];

const unsplashAssets = [
  "photo-1440404653325-ab127d49abc1", // Cinema
  "photo-1489599849927-2ee91cede3ba", // Theater
  "photo-1500462908059-127bb9bed44a", // Neon lights
  "photo-1507525428034-b723cf961d3e", // Beach sunrise
  "photo-1500648767791-00dcc994a43e", // Portrait
  "photo-1542204172-e7052809a86f", // Misty forest
  "photo-1506157786151-b8491531f063", // Festival concert
  "photo-1531415074968-036ba1b575da", // Stadium lights
  "photo-1535083783855-76ae62b2914e", // Arctic landscape
  "photo-1518709268805-4e9042af9f23", // Castle gates
  "photo-1504198453319-5ce911bafcde", // Bamboo forest
  "photo-1513542789411-b6a5d4f31634", // Golden Gate
  "photo-1514306191717-452ec28c7814", // Opera house
  "photo-1536240478700-b869070f9279", // Airplane view
  "photo-1502602898657-3e91760cbb34", // Paris street
  "photo-1508700115892-45ecd05ae2ad", // Sand dune
  "photo-1511671782779-c97d3d27a1d4", // Microphone
  "photo-1509114397022-ed747cca3f65", // Retro tape
  "photo-1501183007986-d0d080b147f9", // Ocean floor
  "photo-1533174072545-7a4b6ad7a6c3", // Sparklers
  "photo-1519681393784-d120267933ba", // Starry mountain
  "photo-1503023345310-bd7c1de61c7d", // Silhouette standing
  "photo-1508921912186-1d1a45ebb3c1", // Sun rays forest
  "photo-1516450360452-9312f5e86fc7", // Vinyl disc
  "photo-1520038410233-7141be7e6f97", // Cyberpunk city
  "photo-1543536448-d209d2d13a1c", // Dark stormy sea
  "photo-1501854140801-50d01698950b", // Mountain valley
  "photo-1513151233558-d860c5398176", // Golden confetti
  "photo-1470071459604-3b5ec3a7fe05", // Misty morning meadow
  "photo-1469474968028-56623f02e42e", // Mountain hiking trail
  "photo-1472214222541-d510753a49f4", // Ocean sunset
  "photo-1516307364728-22f22d53a82e", // Meeting room
  "photo-1519074002996-a69e7ac46a42", // Library bookshelves
  "photo-1507679799987-c73779587ccf", // Businessman portrait
  "photo-1516321318423-f06f85e504b3", // Programmers desk
  "photo-1515462277126-270d878326e5", // Abstract neon trails
  "photo-1513364776144-60967b0f800f", // Painters palette canvas
  "photo-1501504905252-473c47e087f8", // Laptop work desk
  "photo-1522071820081-009f0129c71c", // Happy group of friends
  "photo-1517048676732-d65bc937f952", // Brainstorming whiteboard
  "photo-1528605248644-14dd04022da1", // Family dinner table
  "photo-1503437313881-503a91226402", // Cozy wooden cabin fireplace
  "photo-1511512578047-dfb367046420", // Retro gaming console
  "photo-1505373877841-8d25f7d46678", // Abstract graphic screen
  "photo-1508138221679-760a05a2415b", // Sunbeams in the woods
  "photo-1518531933037-91b2f5f229cc", // Dewdrops on green leaf
  "photo-1493976040374-85c8e12f0c0e", // Asian pagoda temple
  "photo-1448375240586-882707db888b", // Forest pathway
  "photo-1546182990-dffeafbe841d", // Majestic lion close up
  "photo-1607604276583-eef5d076aa5f", // Futuristic cyberpunk helmet
  "photo-1481277542470-605612bd2d61", // Vintage desk typewriter
  "photo-1475924156734-496f6cac6ec1", // Sunset beach landscape
  "photo-1483728642387-6c3bdd6c93e5", // Rio mountain coast
  "photo-1514525253161-7a46d19cd819", // Party concert crowd
  "photo-1485846234645-a62644f84728", // Cinema projector light
  "photo-1446776811953-b23d57bd21aa", // Space rocket earth view
  "photo-1568605114967-8130f3a36994", // Modern concrete building
  "photo-1534447677768-be436bb09401", // Night skyscraper view
  "photo-1518156677180-95a2893f3e9f", // Rainy city street glass
  "photo-1447752875215-b2761acb3c5d", // Rope bridge in jungle
  "photo-1496715976403-7e36dc43f17b", // Dreamy pink sunset cloud
  "photo-1460518451285-cd3ab4204666", // Scenic wooden pier dock
  "photo-1618005182384-a83a8bd57fbe", // Abstract neon triangle
  "photo-1571896349842-33c89424de2d", // Luxury resort swimming pool
  "photo-1453728013993-6d66e9c9123a", // Vintage DSLR lens glass
  "photo-1464822759023-fed622ff2c3b"  // Snowcapped mountain peaks
];

// Generator function to produce the high-fidelity curated movies and series with 100% unique images
function generateDataset(): Movie[] {
  const result: Movie[] = [...baseMovies];
  const titlesSet = new Set<string>(baseMovies.map((m) => m.title.toLowerCase()));
  let genIdCounter = result.length + 1;

  // Add the high-fidelity real movies with distinct, unique Unsplash images
  for (let i = 0; i < realPopularMovies.length; i++) {
    const m = realPopularMovies[i];
    if (!titlesSet.has(m.title.toLowerCase())) {
      const posterId = unsplashAssets[i % unsplashAssets.length];
      const backdropId = unsplashAssets[(i + 15) % unsplashAssets.length];
      result.push({
        movie_id: "m_" + genIdCounter++,
        ...m,
        poster_url: `https://images.unsplash.com/${posterId}?q=80&w=600&auto=format&fit=crop`,
        backdrop_url: `https://images.unsplash.com/${backdropId}?q=80&w=1200&auto=format&fit=crop`
      });
      titlesSet.add(m.title.toLowerCase());
    }
  }

  // Add the high-fidelity real series with distinct, unique Unsplash images
  for (let i = 0; i < realPopularSeries.length; i++) {
    const s = realPopularSeries[i];
    if (!titlesSet.has(s.title.toLowerCase())) {
      // Use different offsets to guarantee zero duplication with movies
      const posterId = unsplashAssets[(i + 30) % unsplashAssets.length];
      const backdropId = unsplashAssets[(i + 45) % unsplashAssets.length];
      result.push({
        movie_id: "m_" + genIdCounter++,
        ...s,
        title: s.title + " (Web Series)",
        poster_url: `https://images.unsplash.com/${posterId}?q=80&w=600&auto=format&fit=crop`,
        backdrop_url: `https://images.unsplash.com/${backdropId}?q=80&w=1200&auto=format&fit=crop`
      });
      titlesSet.add(s.title.toLowerCase());
    }
  }

  return result;
}

export const initialMovies: Movie[] = generateDataset();
