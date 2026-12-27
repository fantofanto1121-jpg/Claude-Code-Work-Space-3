# ゲームを足すときは、ここに1行足して build.py を動かす。絵は art.py で img/ に作る
# id, 名前, 一言, リンク, 分類(p=パズル b=ボードゲーム a=アクション f=友達と l=LapBitアカウント), 大きさ(w=横長 v=スマホだけ横長)
R='.onrender.com/'
GAMES=[
('momonga','ももんがスイング','ツタで森を飛んでいく','https://girigiri-game'+R+'momonga-swing/','al','w'),
('shogi','次の一手','CPUとも友達とも指せる将棋','https://chess-taisen'+R+'shogi/','bfl','w'),
('half','HALF PAINTED','番号どおりに塗るぬり絵','https://half-painted'+R,'p',''),
('think','THINK TWICE','すなおに答えるとまちがえる','https://think-twice-5vub'+R,'p',''),
('reversi','リバーシ','はさんで返す定番','https://chess-taisen'+R+'reversi/','bfl',''),
('niceshot','NICE SHOT','ビリヤード、ミニゴルフ、エアホッケー、卓球','https://nice-shot-sports'+R,'afl','w'),
('girigiri','ぎりぎり','限界の手前で止める','https://girigiri-game'+R,'al',''),
('piece','PIECE BY PIECE','写真と名画のジグソー','https://piece-by-piece-m2mv'+R,'p',''),
('gear','ギアドラフト','4つのパーツを選んで走るレース','https://parts-draft-minirace'+R,'af','w'),
('chess','チェス','CPUとも友達とも指せる','https://chess-taisen'+R+'chess/','bfl','v'),
('color','COLOR SORT','色をそろえて注ぐ','https://color-sort-elzf'+R,'p',''),
('sudoku','数独','見やすい盤面で3段階','https://sudoku-mieru'+R,'p',''),
('neko','みんなのねこの庭','ねこが集まる庭をつくる','https://minna-no-neko-niwa'+R,'f','w'),
('igo','囲碁','9路、13路、19路','https://chess-taisen'+R+'go/','bfl',''),
('soranori','ソラノリ','気球で空の旅','https://soranori'+R,'af',''),
('desktoy','デスクトイ・バトル','机の上の船とサメ','https://desktoy-battle'+R,'af',''),
('arrow','矢印横取りバトル','同じ盤面を取り合う90秒','https://arrow-battle'+R,'pf',''),
('hitofude','ひとふで','全部のマスを一筆で','https://hitofude'+R,'p',''),
('hitofude2','ひとふで2','旗をめざす一筆書き','https://hitofude2'+R,'p',''),
('hitofude3','ひとふで3','2本の線を同時に','https://hitofude3'+R,'p',''),
]
