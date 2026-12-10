export const getComponents = async (req, res) => {
  try {
    const components = [
      {
        id: 1,
        name: "Button",
        category: "Basic",
        description: "Reusable button component",
      },
      {
        id: 2,
        name: "Input",
        category: "Form",
        description: "Text input component",
      },
      {
        id: 3,
        name: "Card",
        category: "Layout",
        description: "Container for displaying content",
      },
      {
        id: 4,
        name: "Table",
        category: "Data Display",
        description: "Component for displaying tabular data",
      },
      {
        id: 5,
        name: "Modal",
        category: "Overlay",
        description: "Dialog component for displaying additional content",
      },
    ];

    return res.status(200).json({
      success: true,
      message: "Component library berhasil diambil",
      data: components,
    });
  } catch (error) {
    console.error("Get components error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil component library",
    });
  }
};