import { keepListsOpenWhenKeyboardCloses } from "./keyboard-resize";

// A biblioteca das listas fecha a lista em qualquer "resize". No Android o teclado fechando é um
// resize: o primeiro toque numa lista abria e fechava em seguida.
describe("listas e o teclado do celular", () => {
  const closeList = vi.fn(); // o que a biblioteca faz no resize
  let stop: () => void;

  const resize = (width: number, height: number) => {
    Object.assign(window, { innerWidth: width, innerHeight: height });
    window.dispatchEvent(new Event("resize"));
  };

  const openList = () => {
    const list = document.createElement("div");
    list.setAttribute("role", "listbox");
    document.body.appendChild(list);
  };

  beforeEach(() => {
    closeList.mockClear();
    Object.assign(window, { innerWidth: 390, innerHeight: 500 });
    window.addEventListener("resize", closeList); // registrado antes, como pode acontecer
    stop = keepListsOpenWhenKeyboardCloses();
  });
  afterEach(() => {
    stop();
    window.removeEventListener("resize", closeList);
    document.body.innerHTML = "";
  });

  it("só a altura mudou com uma lista aberta: ela não é avisada", () => {
    openList();
    resize(390, 840);
    expect(closeList).not.toHaveBeenCalled();
  });

  it("sem lista aberta, o resize segue para quem precisar", () => {
    resize(390, 840);
    expect(closeList).toHaveBeenCalledTimes(1);
  });

  it("girar o aparelho (largura mudou) continua fechando a lista", () => {
    openList();
    resize(840, 390);
    expect(closeList).toHaveBeenCalledTimes(1);
  });
});
